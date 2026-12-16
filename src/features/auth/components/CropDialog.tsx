"use client";

import { useCallback, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { Image as ImageIcon, Warning } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";

async function cropToDataUrl(src: string, area: Area, size = 320): Promise<string> {
  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const i = new window.Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, size, size);
  return canvas.toDataURL("image/jpeg", 0.88);
}

interface Props {
  src: string | null;
  failed: boolean;
  saving: boolean;
  onCancel: () => void;
  onRetry: () => void;
  onSave: (dataUrl: string) => void;
}

/** 3f — Crop Photo (After Upload) / (Upload Failed). Card 440, r20, p32, gap20, shadow 0 12 40 #000/25%. */
export function CropDialog({ src, failed, saving, onCancel, onRetry, onSave }: Props) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1.2);
  const [area, setArea] = useState<Area | null>(null);
  const onComplete = useCallback((_: Area, px: Area) => setArea(px), []);
  const open = !!src || failed;

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onCancel()}>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                className="fixed inset-0 z-40 bg-white/20 backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild aria-describedby="crop-desc">
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className="fixed left-1/2 top-1/2 z-50 flex w-[calc(100%-32px)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-5 rounded-modal bg-white p-6 font-inter shadow-modal sm:p-8"
              >
                <div className="flex flex-col items-center gap-5 text-center">
                  <Dialog.Title className="text-[22px] font-bold leading-[26.6px] text-ink">
                    {failed ? "Upload failed" : "Crop your photo"}
                  </Dialog.Title>
                  <Dialog.Description id="crop-desc" className="text-[13px] leading-4 text-muted">
                    {failed
                      ? "Check your connection and try again."
                      : "For best results, use a PNG or JPG image at least 300 × 300px."}
                  </Dialog.Description>
                </div>

                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-chip">
                  {failed ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-[14px]">
                      <div className="grid size-14 place-items-center rounded-full bg-white">
                        <Warning size={28} className="text-ink" />
                      </div>
                      <p className="text-sm font-medium text-ink">Upload failed</p>
                    </div>
                  ) : src ? (
                    <Cropper
                      image={src}
                      crop={crop}
                      zoom={zoom}
                      aspect={1}
                      cropShape="round"
                      showGrid={false}
                      onCropChange={setCrop}
                      onZoomChange={setZoom}
                      onCropComplete={onComplete}
                      style={{ cropAreaStyle: { border: "2px solid #fff", color: "rgba(255,255,255,0.35)" } }}
                    />
                  ) : null}
                </div>

                {!failed ? (
                  <div className="flex w-full items-center gap-4">
                    <ImageIcon size={16} className="shrink-0 text-muted" aria-hidden />
                    <input
                      type="range"
                      min={1}
                      max={3}
                      step={0.01}
                      value={zoom}
                      aria-label="Zoom"
                      onChange={(e) => setZoom(Number(e.target.value))}
                      className="zoom-slider h-1 w-full cursor-pointer appearance-none rounded-full bg-[#e5e5e8]"
                    />
                    <ImageIcon size={20} className="shrink-0 text-muted" aria-hidden />
                  </div>
                ) : null}

                <div className="flex w-full items-center gap-3">
                  <Dialog.Close asChild>
                    <button type="button" className="h-12 flex-1 rounded-field text-sm font-medium text-muted transition-colors hover:bg-chip hover:text-ink">
                      Cancel
                    </button>
                  </Dialog.Close>
                  <Button
                    className="w-[206px] shrink-0 font-inter font-medium"
                    loading={saving}
                    onClick={async () => {
                      if (failed) return onRetry();
                      if (src && area) onSave(await cropToDataUrl(src, area));
                    }}
                  >
                    {failed ? "Try Again" : "Save Photo"}
                  </Button>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
