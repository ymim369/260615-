'use client';

import { useRef } from 'react';

interface FileInputProps {
  accept: string;
  onChange: (file: File) => void;
  placeholder?: string;
  required?: boolean;
}

export default function FileInput({ accept, onChange, placeholder, required }: FileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onChange(file);
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        required={required}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-hyundai-blue hover:bg-blue-50 transition-colors cursor-pointer"
      >
        <p className="text-gray-600">
          📁 파일을 클릭하여 업로드
        </p>
        <p className="text-sm text-gray-500 mt-1">
          {placeholder || '파일을 선택하세요'}
        </p>
      </button>
    </div>
  );
}
