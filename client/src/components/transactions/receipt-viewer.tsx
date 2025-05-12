import { useState } from "react";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Eye, Download, ZoomIn, ZoomOut, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface ReceiptViewerProps {
  imageUrl: string;
  transactionId?: number;
  className?: string;
  triggerClassName?: string;
  buttonVariant?: "default" | "secondary" | "outline" | "ghost" | "link" | "destructive";
}

export function ReceiptViewer({
  imageUrl,
  transactionId,
  className,
  triggerClassName,
  buttonVariant = "outline"
}: ReceiptViewerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  const handleDownload = () => {
    // Create a temporary link element
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = `receipt-${transactionId || "transaction"}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.25, 0.5));
  };

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant={buttonVariant} 
          size="sm" 
          className={cn("flex items-center gap-1", triggerClassName)}
        >
          <Eye className="h-4 w-4" />
          <span>View Receipt</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Transaction Receipt {transactionId ? `#${transactionId}` : ""}</DialogTitle>
          <div className="flex items-center space-x-2 mt-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex items-center gap-1"
              onClick={handleZoomIn}
            >
              <ZoomIn className="h-4 w-4" />
              <span className="hidden sm:inline">Zoom In</span>
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="flex items-center gap-1"
              onClick={handleZoomOut}
            >
              <ZoomOut className="h-4 w-4" />
              <span className="hidden sm:inline">Zoom Out</span>
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="flex items-center gap-1"
              onClick={handleRotate}
            >
              <RotateCw className="h-4 w-4" />
              <span className="hidden sm:inline">Rotate</span>
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="flex items-center gap-1 ml-auto"
              onClick={handleDownload}
            >
              <Download className="h-4 w-4" />
              <span>Download</span>
            </Button>
          </div>
        </DialogHeader>
        <div className="flex-1 overflow-auto p-1 mt-4 bg-background rounded-md">
          <div 
            className={cn("flex items-center justify-center min-h-[300px]", className)}
          >
            <img 
              src={imageUrl} 
              alt="Transaction Receipt" 
              className="max-w-full h-auto object-contain transition-all"
              style={{ 
                transform: `scale(${zoom}) rotate(${rotation}deg)`,
                transformOrigin: 'center'
              }} 
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}