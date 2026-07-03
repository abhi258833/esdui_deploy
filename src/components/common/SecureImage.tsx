import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import axiosInstance from "@/api/axiosInstance";

interface SecureImageProps {
  srcPath: string;
  alt?: string;
  className?: string;
}

export const SecureImage = ({ srcPath, alt, className }: SecureImageProps) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let url: string | null = null;

    const loadImage = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get(srcPath, {
          responseType: "blob",
        });
        if (active) {
          url = URL.createObjectURL(response.data);
          setImageUrl(url);
          setError(false);
        }
      } catch (err) {
        console.error("Image load error:", err);
        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadImage();

    return () => {
      active = false;
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [srcPath]);

  if (loading) {
    return (
      <div className="flex items-center justify-center w-full h-full min-h-[100px] bg-muted animate-pulse rounded-lg">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !imageUrl) {
    return (
      <div className="flex items-center justify-center w-full h-full min-h-[100px] bg-muted text-muted-foreground text-xs text-center p-4 rounded-lg border border-dashed">
        No preview available
      </div>
    );
  }

  return <img src={imageUrl} alt={alt} className={className} />;
};
