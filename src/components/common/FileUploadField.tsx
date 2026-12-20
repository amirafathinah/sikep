import React, { useRef, useState } from 'react';
import { Upload, FileText, ExternalLink, Trash2, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { DokumenFile } from '../../types';
import { uploadDokumenFile, isOpenableDocumentUrl } from '../../lib/storage';

interface FileUploadFieldProps {
  label: string;
  description: string;
  value: DokumenFile | null;
  onChange: (file: DokumenFile | null) => void;
  folder: 'pengajuan' | 'laporan';
  userId?: string | null;
  acceptImages?: boolean;
  required?: boolean;
}

export const FileUploadField: React.FC<FileUploadFieldProps> = ({
  label,
  description,
  value,
  onChange,
  folder,
  userId,
  acceptImages = false,
  required = true,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  const acceptAttr = acceptImages
    ? 'application/pdf,image/jpeg,image/png,image/webp'
    : 'application/pdf';

  const processFile = async (rawFile: File) => {
    setErrorMsg(null);
    setNoticeMsg(null);
    setIsUploading(true);
    try {
      const result = await uploadDokumenFile(rawFile, folder, userId, acceptImages);
      if (result.error) {
        setErrorMsg(result.error);
        return;
      }
      if (result.file) {
        onChange(result.file);
        if (result.notice) {
          setNoticeMsg(result.notice);
        }
      }
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      void processFile(selected);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      void processFile(dropped);
    }
  };

  const canPreview = isOpenableDocumentUrl(value?.url);

  return (
    <div
      className={`rounded-xl border p-3.5 transition-colors space-y-2.5 ${
        isDragging
          ? 'border-[#16A3B2] bg-[#EBF7F9]'
          : value
          ? 'border-[#DDE9EE] bg-[#F4F8FA]/80'
          : 'border-[#DDE9EE] bg-white'
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="font-semibold text-[#0E5A7F] text-xs block">
            {label}
            {required && <span className="text-rose-500 ml-0.5">*</span>}
          </span>
          <span className="text-[11px] text-slate-500 block mt-0.5">{description}</span>
        </div>

        {value ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md shrink-0">
            <CheckCircle2 className="w-3 h-3" />
            <span>Terunggah</span>
          </span>
        ) : (
          <span className="text-[10px] font-medium text-slate-400 shrink-0">
            {acceptImages ? 'PDF / JPG / PNG' : 'PDF'}
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={acceptAttr}
        onChange={handleFileChange}
        className="hidden"
      />

      {isUploading ? (
        <div className="flex items-center justify-center gap-2 py-4 px-3 rounded-lg border border-dashed border-[#16A3B2]/60 bg-[#EBF7F9]/60 text-xs font-medium text-[#0E5A7F]">
          <Loader2 className="w-4 h-4 animate-spin text-[#16A3B2]" />
          <span>Mengunggah file...</span>
        </div>
      ) : value ? (
        <div className="space-y-2">
          <div className="p-2.5 bg-white rounded-lg border border-[#DDE9EE] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="w-4 h-4 text-[#0E5A7F] shrink-0" />
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-medium text-slate-800 truncate">
                  {value.name}
                </p>
                {value.size && (
                  <p className="text-[10px] text-slate-400">
                    {value.size}
                    {value.uploadDate ? ` · ${value.uploadDate}` : ''}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {canPreview && (
                <a
                  href={value.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg text-[#0E5A7F] hover:bg-[#EBF7F9] transition-colors"
                  title="Buka / Pratinjau file"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="px-2 py-1 rounded-md text-[10px] font-semibold text-[#0E5A7F] hover:bg-[#EBF7F9] transition-colors"
              >
                Ganti
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange(null);
                  setNoticeMsg(null);
                }}
                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                title="Hapus file"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full py-4 px-3 rounded-lg border border-dashed border-[#0E5A7F]/30 hover:border-[#16A3B2] bg-[#F4F8FA]/60 hover:bg-[#EBF7F9]/70 transition-colors flex flex-col items-center justify-center gap-1 text-center cursor-pointer"
        >
          <Upload className="w-4 h-4 text-[#16A3B2]" />
          <span className="text-[11px] font-semibold text-[#0E5A7F]">
            Pilih file atau seret ke sini
          </span>
          <span className="text-[10px] text-slate-400">
            {acceptImages ? 'PDF, JPG, PNG (Maks. 10 MB)' : 'Format PDF resmi (Maks. 10 MB)'}
          </span>
        </button>
      )}

      {errorMsg && (
        <p className="text-[11px] text-rose-600 flex items-start gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </p>
      )}

      {noticeMsg && !errorMsg && (
        <p className="text-[10px] text-amber-700 leading-relaxed">{noticeMsg}</p>
      )}
    </div>
  );
};
