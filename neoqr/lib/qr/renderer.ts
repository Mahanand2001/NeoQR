import type { ExportOptions, QRCustomization } from "./types";

type QRCodeStylingOptions = {
  width: number;
  height: number;
  type: "svg" | "canvas";
  data: string;
  margin: number;
  qrOptions: {
    errorCorrectionLevel: "L" | "M" | "Q" | "H";
  };
  image?: string;
  imageOptions?: {
    hideBackgroundDots: boolean;
    imageSize: number;
    margin: number;
    crossOrigin: string;
  };
  dotsOptions: {
    type: QRCustomization["dotStyle"];
    color?: string;
    gradient?: {
      type: "linear" | "radial";
      rotation: number;
      colorStops: { offset: number; color: string }[];
    };
  };
  backgroundOptions: {
    color: string;
  };
  cornersSquareOptions: {
    type: QRCustomization["cornerSquareStyle"];
    color: string;
  };
  cornersDotOptions: {
    type: QRCustomization["cornerDotStyle"];
    color: string;
  };
};

export function buildQRStylingOptions(
  payload: string,
  customization: QRCustomization,
  size = 320,
  renderType: "svg" | "canvas" = "svg"
): QRCodeStylingOptions {
  const safePayload = payload.trim() || "https://qrstudio.app";
  const fgColor = customization.gradient.enabled
    ? customization.gradient.color1
    : customization.foregroundColor;

  return {
    width: size,
    height: size,
    type: renderType,
    data: safePayload,
    margin: customization.margin,
    qrOptions: {
      errorCorrectionLevel: customization.errorCorrectionLevel,
    },
    ...(customization.logoDataUrl
      ? {
          image: customization.logoDataUrl,
          imageOptions: {
            hideBackgroundDots: true,
            imageSize: customization.logoSize,
            margin: customization.logoMargin,
            crossOrigin: "anonymous",
          },
        }
      : {}),
    dotsOptions: {
      type: customization.dotStyle,
      ...(customization.gradient.enabled
        ? {
            gradient: {
              type: customization.gradient.type,
              rotation: (customization.gradient.rotation * Math.PI) / 180,
              colorStops: [
                { offset: 0, color: customization.gradient.color1 },
                { offset: 1, color: customization.gradient.color2 },
              ],
            },
          }
        : { color: customization.foregroundColor }),
    },
    backgroundOptions: {
      color: customization.transparentBg ? "transparent" : customization.backgroundColor,
    },
    cornersSquareOptions: {
      type: customization.cornerSquareStyle,
      color: fgColor,
    },
    cornersDotOptions: {
      type: customization.cornerDotStyle,
      color: fgColor,
    },
  };
}

async function createQRInstance(
  payload: string,
  customization: QRCustomization,
  size: number,
  renderType: "svg" | "canvas" = "canvas"
) {
  const { default: QRCodeStyling } = await import("qr-code-styling");
  const opts = buildQRStylingOptions(payload, customization, size, renderType);
  return new QRCodeStyling(opts as ConstructorParameters<typeof QRCodeStyling>[0]);
}

async function composeFramedCanvas(
  qrBlob: Blob,
  customization: QRCustomization,
  size: number,
  transparentBg: boolean
): Promise<HTMLCanvasElement> {
  const hasFrame = customization.frameStyle !== "none" && customization.frameText.trim().length > 0;
  const padding = hasFrame ? Math.round(size * 0.08) : 0;
  const bannerHeight = hasFrame ? Math.round(size * 0.16) : 0;
  const totalWidth = size + padding * 2;
  const totalHeight = size + padding * 2 + bannerHeight;

  const canvas = document.createElement("canvas");
  canvas.width = totalWidth;
  canvas.height = totalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is not available in this browser.");

  if (!transparentBg) {
    ctx.fillStyle = hasFrame
      ? customization.frameColor
      : customization.backgroundColor;
    ctx.fillRect(0, 0, totalWidth, totalHeight);
  }

  const img = new Image();
  const url = URL.createObjectURL(qrBlob);
  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to render QR image onto canvas."));
      img.src = url;
    });

    if (hasFrame) {
      // Draw inner rounded white/bg card for QR
      const cardRadius = Math.round(size * 0.04);
      ctx.fillStyle = customization.transparentBg
        ? "#ffffff"
        : customization.backgroundColor;
      ctx.beginPath();
      ctx.roundRect(padding, padding, size, size, cardRadius);
      ctx.fill();
      ctx.drawImage(img, padding, padding, size, size);

      // Draw frame label
      ctx.fillStyle = customization.frameTextColor || "#ffffff";
      ctx.font = `700 ${Math.max(14, Math.round(size * 0.068))}px Inter, system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        customization.frameText.toUpperCase(),
        totalWidth / 2,
        padding + size + bannerHeight / 2 + padding * 0.25
      );
    } else {
      ctx.drawImage(img, 0, 0, size, size);
    }
  } finally {
    URL.revokeObjectURL(url);
  }

  return canvas;
}

export async function generateQRBlob(
  payload: string,
  customization: QRCustomization,
  options: Omit<ExportOptions, "fileName">
): Promise<Blob> {
  const effectiveCust: QRCustomization = {
    ...customization,
    transparentBg:
      options.format === "jpeg" ? false : options.transparentBg || customization.transparentBg,
  };

  if (options.format === "svg") {
    const qr = await createQRInstance(payload, effectiveCust, options.size, "svg");
    const raw = await qr.getRawData("svg");
    if (!raw) throw new Error("SVG export failed.");
    return raw instanceof Blob ? raw : new Blob([raw as unknown as ArrayBuffer], { type: "image/svg+xml" });
  }

  const qr = await createQRInstance(payload, effectiveCust, options.size, "canvas");
  const rawPng = await qr.getRawData("png");
  if (!rawPng) throw new Error("QR rasterization failed.");
  const pngBlob =
    rawPng instanceof Blob ? rawPng : new Blob([rawPng as unknown as ArrayBuffer], { type: "image/png" });

  const hasFrame = effectiveCust.frameStyle !== "none" && effectiveCust.frameText.trim().length > 0;
  if (options.format === "png" && !hasFrame) {
    return pngBlob;
  }

  const canvas = await composeFramedCanvas(
    pngBlob,
    effectiveCust,
    options.size,
    effectiveCust.transparentBg && options.format !== "jpeg"
  );

  if (options.format === "pdf") {
    const { jsPDF } = await import("jspdf");
    const dataUrl = canvas.toDataURL("image/png");
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const qrSizeMm = 110;
    const x = (pageWidth - qrSizeMm) / 2;
    const aspect = canvas.height / canvas.width;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.text("QR Studio — Print Export", pageWidth / 2, 26, { align: "center" });
    pdf.addImage(dataUrl, "PNG", x, 40, qrSizeMm, qrSizeMm * aspect);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(110);
    pdf.text(
      payload.length > 90 ? `${payload.slice(0, 90)}...` : payload,
      pageWidth / 2,
      48 + qrSizeMm * aspect,
      { align: "center" }
    );
    return pdf.output("blob");
  }

  const mimeMap: Record<string, string> = {
    png: "image/png",
    jpeg: "image/jpeg",
    webp: "image/webp",
  };
  const mime = mimeMap[options.format] ?? "image/png";

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error(`Browser could not encode ${options.format.toUpperCase()} image.`));
      },
      mime,
      0.95
    );
  });
}
