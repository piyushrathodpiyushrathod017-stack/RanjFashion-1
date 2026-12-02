"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Download, Upload } from "lucide-react";
import { toast } from "sonner";

export default function ImportPage() {
  const handleExport = () => {
    fetch("/api/admin/export")
      .then((r) => r.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "ranjfashion-products.csv";
        a.click();
        window.URL.revokeObjectURL(url);
        toast.success("CSV exported");
      })
      .catch(() => toast.error("Export failed"));
  };

  const handleImport = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("/api/admin/import", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? "Import failed");
      toast.success(
        `Imported: ${data.success} success, ${data.error} errors`
      );
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Import failed");
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length) {
      handleImport(files[0]);
    }
  };

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      handleImport(e.target.files[0]);
    }
  };

  const sampleCsv =
    "SKU,Name_EN,Name_GU,Name_HI,Category,Selling_Price,Original_Price,Description_EN,Description_GU,Description_HI,Sizes,Colors,Stock_JSON,Image_URL,Is_Active\nMW-0001,Premium Cotton Shirt,પ્રીમિયમ કોટન શર્ટ,परीमियम कॉटन शर्ट,mens-wear,1299,1599,A crisp premium cotton shirt.,એક ક્રિસ્પ પ્રીમિયમ કોટન શર્ટ.,एक कुरकुरा प्रीमियम कॉटन शर्ट.,S|M|L|XL,Black|White|Beige,{\"M-Black\":5,\"L-White\":3},/images/products/p01.svg,true";

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2">Import / Export</h1>
        <p className="text-black/60">
          Export all products as CSV, or import products via CSV.
        </p>
      </div>

      <div className="rounded-lg border border-black/10 bg-white p-8 shadow-sm text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Download className="w-8 h-8" aria-hidden="true" />
          <Button variant="outline" size="lg" onClick={handleExport}>
            Export Products CSV
          </Button>
        </div>
        <p className="text-sm text-black/50 mb-6">
          Downloads all products with columns: SKU, names (EN/GU/HI), category,
          prices, descriptions, sizes, colors, stock JSON, active status.
        </p>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDragLeave={(e) => e.preventDefault()}
          onDrop={onDrop}
          className="border-2 border-dashed border-black/20 rounded-lg p-8 hover:border-black transition-colors"
        >
          <Upload className="w-8 h-8 mx-auto mb-3" aria-hidden="true" />
          <p className="text-black mb-2">
            Drag and drop a CSV file to import
          </p>
          <p className="text-xs text-black/40 mb-4">
            Supports .csv. Stock column: JSON mapping size-color to quantity.
          </p>
          <input
            id="csv-file"
            type="file"
            accept=".csv"
            onChange={onFileSelect}
            className="sr-only"
          />
          <button
            onClick={(e) => {
              e.preventDefault();
              const input = document.getElementById(
                "csv-file"
              ) as HTMLInputElement | null;
              if (input) input.click();
            }}
            className="text-sm text-black underline underline-offset-4"
          >
            Browse files
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-black/10 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-lg font-heading font-semibold">Sample CSV Format</h3>
          <button
            type="button"
            onClick={() => {
              const blob = new Blob([sampleCsv], { type: "text/csv;charset=utf-8" });
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "ranjfashion-sample.csv";
              a.click();
              window.URL.revokeObjectURL(url);
            }}
            className="text-sm underline underline-offset-4"
          >
            Download sample
          </button>
        </div>
        <textarea
          value={sampleCsv}
          readOnly
          rows={6}
          className="w-full font-mono text-sm bg-black/5 rounded-md border border-black/10 p-4"
        />
        <p className="mt-3 text-xs text-black/50">
          Stock_JSON maps &quot;size-color&quot; to quantity. Image_URL is optional
          (defaults to a placeholder). Categories: mens-wear, womens-wear,
          kids-wear, inner-wear.
        </p>
      </div>
    </div>
  );
}
