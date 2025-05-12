import { useState, useRef, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Upload, X, Image as ImageIcon, AlertCircle, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFileChange: (file: File | null) => void;
  acceptedFileTypes?: string;
  maxSizeMB?: number;
  label?: string;
  initialPreview?: string | null;
  isLoading?: boolean;
  error?: string | null;
  className?: string;
}

export function FileUpload({
  onFileChange,
  acceptedFileTypes = "image/*",
  maxSizeMB = 5,
  label = "Upload file",
  initialPreview = null,
  isLoading = false,
  error = null,
  className,
}: FileUploadProps) {
  const [preview, setPreview] = useState<string | null>(initialPreview);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(error);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const maxSizeBytes = maxSizeMB * 1024 * 1024; // Convert MB to bytes

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    processFile(file);
  };

  const processFile = (file: File | null) => {
    if (!file) {
      setPreview(null);
      setFileError(null);
      onFileChange(null);
      return;
    }

    // Validate file size
    if (file.size > maxSizeBytes) {
      setFileError(`File size exceeds ${maxSizeMB}MB limit`);
      onFileChange(null);
      return;
    }

    // Create preview for images
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      // For non-image files, just show the filename
      setPreview(null);
    }

    setFileError(null);
    onFileChange(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files?.length) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const clearFile = () => {
    setPreview(null);
    setFileError(null);
    onFileChange(null);
    
    // Reset the file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className={cn("w-full", className)}>
      <label className="block text-sm font-medium mb-1">{label}</label>
      
      {!preview && (
        <div
          className={cn(
            "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors",
            isDragging ? "border-primary bg-primary/5" : "border-border",
            fileError ? "border-destructive bg-destructive/5" : ""
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="flex flex-col items-center justify-center gap-2">
            <Upload className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Drag and drop file here, or <span className="text-primary font-medium">browse</span>
            </p>
            <p className="text-xs text-muted-foreground">
              Accepts {acceptedFileTypes.replace("*", "all")} files up to {maxSizeMB}MB
            </p>
          </div>
          <Input
            ref={fileInputRef}
            type="file"
            accept={acceptedFileTypes}
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      )}

      {preview && preview.startsWith("data:image") && (
        <div className="relative mt-2 rounded-lg border overflow-hidden">
          <img 
            src={preview} 
            alt="File preview" 
            className="w-full h-auto max-h-[300px] object-contain"
          />
          <Button
            size="icon"
            variant="destructive"
            className="absolute top-2 right-2 h-6 w-6 rounded-full opacity-80 hover:opacity-100"
            onClick={(e) => {
              e.stopPropagation();
              clearFile();
            }}
          >
            <X className="h-3 w-3" />
          </Button>
          <div className="absolute bottom-0 left-0 right-0 bg-background/80 backdrop-blur-sm p-2 text-xs">
            <div className="flex items-center gap-1">
              <Check className="h-3 w-3 text-primary" />
              <span>File uploaded successfully</span>
            </div>
          </div>
        </div>
      )}

      {preview && !preview.startsWith("data:image") && (
        <div className="flex items-center gap-2 mt-2 p-3 rounded-lg border">
          <div className="bg-muted rounded-md p-2">
            <ImageIcon className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0 text-sm">Receipt uploaded</div>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8"
            onClick={clearFile}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {(isLoading || fileError) && (
        <div className={cn(
          "flex items-center gap-2 mt-2 p-2 text-sm rounded",
          fileError ? "text-destructive bg-destructive/10" : "text-muted-foreground"
        )}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Uploading file...</span>
            </>
          ) : fileError ? (
            <>
              <AlertCircle className="h-4 w-4" />
              <span>{fileError}</span>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}