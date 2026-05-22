"use client"

import { useCallback, useState } from "react"
import { useDropzone, type FileRejection } from "react-dropzone"
import { Upload, X, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const MAX_SIZE_BYTES = 10 * 1024 * 1024 // 10MB

interface FileUploadProps {
  onFileSelect: (file: File) => void
  accept?: Record<string, string[]>
  label?: string
  className?: string
}

export function FileUpload({
  onFileSelect,
  accept = { "image/*": [], "application/pdf": [".pdf"] },
  label = "Clique ou arraste um arquivo",
  className,
}: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
      setError(null)
      if (rejectedFiles.length > 0) {
        const msg = rejectedFiles[0]?.errors[0]?.message ?? "Arquivo inválido"
        setError(msg.includes("size") ? "Arquivo deve ter no máximo 10MB" : msg)
        return
      }
      const file = acceptedFiles[0]
      if (file) {
        setSelectedFile(file)
        onFileSelect(file)
      }
    },
    [onFileSelect]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize: MAX_SIZE_BYTES,
    multiple: false,
  })

  return (
    <div className={cn("space-y-2", className)}>
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-6 cursor-pointer transition-colors text-center",
          isDragActive ? "border-primary bg-primary/5" : "border-muted hover:border-muted-foreground/50"
        )}
      >
        <input {...getInputProps()} />
        <Upload className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-xs text-muted-foreground mt-1">Máximo 10MB</p>
      </div>

      {selectedFile && (
        <div className="flex items-center gap-2 rounded-md border p-2 text-sm">
          <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <span className="flex-1 truncate">{selectedFile.name}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => setSelectedFile(null)}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
