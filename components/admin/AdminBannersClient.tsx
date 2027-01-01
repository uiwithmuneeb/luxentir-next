"use client";

import { useState } from "react";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { useRouter } from "next/navigation";

type ImageField = "image" | "mobileImage";

type Banner = {
  id: number;
  title: string;
  subtitle?: string | null;
  image: string;
  mobileImage?: string | null;
  buttonText?: string | null;
  buttonLink?: string | null;
  status: string;
  sortOrder: number;
};

const emptyForm = {
  title: "",
  subtitle: "",
  image: "",
  mobileImage: "",
  buttonText: "",
  buttonLink: "",
  status: "Active",
  sortOrder: 0,
};

export default function AdminBannersClient({
  banners,
}: {
  banners: Banner[];
}) {
  const router = useRouter();

  const [uploading, setUploading] = useState<ImageField | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ ...emptyForm });
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

  const busy = uploading !== null || saving;

  const uploadBannerImage = async (
    file: File,
    field: ImageField
  ) => {
    setUploading(field);
    setMessage("");

    try {
      const formData = new FormData();

      formData.append("file", file);
      formData.append("folder", "banners");

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || typeof data.url !== "string" || !data.url.trim()) {
        setMessage(data.message || "Banner image upload failed.");
        return;
      }

      setForm((prev) => ({
        ...prev,
        [field]: data.url,
      }));
    } catch {
      setMessage("Image upload failed. Please try again.");
    } finally {
      setUploading(null);
    }
  };

  const resetForm = () => {
    setForm({ ...emptyForm });
    setEditingBanner(null);
    setMessage("");
  };

  const saveBanner = async () => {
    setMessage("");

    if (!form.title.trim()) {
      setMessage("Please enter a banner title.");
      return;
    }

    if (!form.image.trim()) {
      setMessage("Please upload a desktop banner image.");
      return;
    }

    setSaving(true);

    try {
      const endpoint = editingBanner
        ? `/api/admin/banners/${editingBanner.id}`
        : "/api/admin/banners";

      const method = editingBanner ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        setMessage("Banner could not be saved.");
        return;
      }

      router.refresh();
      resetForm();

      setMessage("Banner saved successfully.");
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const renderImageField = (
    field: ImageField,
    label: string,
    dimensions: string,
    aspectRatio: string,
    previewWidth: number
  ) => (
    <div className="admin-field full">
      <label htmlFor={`${field}-upload`}>
        {label}
      </label>

      <p
        style={{
          fontSize: 12,
          opacity: 0.75,
          margin: "4px 0 10px",
        }}
      >
        Recommended size: {dimensions}
      </p>

      <input
        id={`${field}-upload`}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={busy}
        onChange={(e) => {
          const file = e.target.files?.[0];

          e.target.value = "";

          if (file) {
            void uploadBannerImage(file, field);
          }
        }}
      />

      {uploading === field && (
        <p className="admin-form-message">
          Uploading {label.toLowerCase()}...
        </p>
      )}

      <input
        className="field"
        placeholder={`${label} URL`}
        aria-label={`${label} URL`}
        value={form[field]}
        disabled={busy}
        onChange={(e) =>
          setForm((prev) => ({
            ...prev,
            [field]: e.target.value,
          }))
        }
      />

      {form[field] && (
        <div style={{ marginTop: 12 }}>
          <div
            style={{
              width: "100%",
              maxWidth: previewWidth,
              aspectRatio,
              borderRadius: 12,
              overflow: "hidden",
              border: "1px solid var(--line)",
              background: "var(--surface-2)",
            }}
          >
            <img
              src={form[field]}
              alt={`${label} preview`}
              style={{
                display: "block",
                width: "100%",
                height: "100%",
                objectFit: "contain",
              }}
            />
          </div>

          <div
            className="admin-actions"
            style={{ marginTop: 10 }}
          >
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  [field]: "",
                }))
              }
            >
              Remove Image
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <main className="admin-shell">
      <AdminSidebar />

      <section className="admin-main">
        <AdminHeader
          title="Hero Banner Management"
          subtitle="Manage desktop and mobile homepage banners."
        />

        <div className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2>
                {editingBanner ? "Edit Banner" : "Add New Banner"}
              </h2>

              <span>Homepage hero slider management</span>
            </div>
          </div>

          <div className="admin-form-grid">
            <input
              className="field"
              placeholder="Banner Title"
              value={form.title}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  title: e.target.value,
                }))
              }
            />

            <input
              className="field"
              placeholder="Button Text"
              value={form.buttonText}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  buttonText: e.target.value,
                }))
              }
            />

            <textarea
              className="field"
              placeholder="Banner Subtitle"
              value={form.subtitle}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  subtitle: e.target.value,
                }))
              }
            />

            <input
              className="field"
              placeholder="Button Link"
              value={form.buttonLink}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  buttonLink: e.target.value,
                }))
              }
            />

            {renderImageField(
              "image",
              "Desktop Banner",
              "1920 × 600 px (16:5)",
              "16 / 5",
              680
            )}

            {renderImageField(
              "mobileImage",
              "Mobile Banner (Optional)",
              "1080 × 1350 px (4:5)",
              "4 / 5",
              240
            )}

            <div className="admin-field full">
              <small>
                If no mobile banner is uploaded, the desktop
                banner will be used on mobile devices.
              </small>
            </div>

            <input
              className="field"
              type="number"
              placeholder="Sort Order"
              value={form.sortOrder}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  sortOrder: Number(e.target.value),
                }))
              }
            />

            <select
              className="field"
              value={form.status}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  status: e.target.value,
                }))
              }
            >
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>

          {message && (
            <p className="admin-form-message" role="status">
              {message}
            </p>
          )}

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 10,
              marginTop: 20,
            }}
          >
            {editingBanner && (
              <button
                type="button"
                className="admin-secondary-btn"
                disabled={busy}
                onClick={resetForm}
              >
                Cancel
              </button>
            )}

            <button
              type="button"
              className="admin-primary-btn"
              onClick={saveBanner}
              disabled={busy}
            >
              {saving
                ? "Saving..."
                : editingBanner
                  ? "Update Banner"
                  : "Save Banner"}
            </button>
          </div>
        </div>

        <div className="admin-panel">
          <div className="admin-panel-head">
            <h2>Hero Banners</h2>
            <span>Total banners: {banners.length}</span>
          </div>

          <div className="admin-products-table">
            {banners.map((banner) => (
              <div
                key={banner.id}
                className="admin-products-row"
              >
                <div className="admin-product-cell">
                  <img
                    src={banner.image}
                    alt={banner.title}
                  />

                  <div>
                    <strong>{banner.title}</strong>

                    <p>Sort Order: {banner.sortOrder}</p>

                    <small>
                      {banner.mobileImage
                        ? "Mobile banner available"
                        : "Desktop banner only"}
                    </small>
                  </div>
                </div>

                <span>{banner.status}</span>

                <div className="admin-actions">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setEditingBanner(banner);
                      setMessage("");

                      setForm({
                        title: banner.title,
                        subtitle: banner.subtitle || "",
                        image: banner.image,
                        mobileImage: banner.mobileImage || "",
                        buttonText: banner.buttonText || "",
                        buttonLink: banner.buttonLink || "",
                        status: banner.status,
                        sortOrder: banner.sortOrder || 0,
                      });
                    }}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      setSaving(true);
                      setMessage("");

                      try {
                        const res = await fetch(
                          `/api/admin/banners/${banner.id}`,
                          {
                            method: "DELETE",
                          }
                        );

                        if (!res.ok) {
                          setMessage("Banner could not be deleted.");
                          return;
                        }

                        if (editingBanner?.id === banner.id) {
                          resetForm();
                        }

                        router.refresh();
                        setMessage("Banner deleted successfully.");
                      } catch {
                        setMessage("Banner could not be deleted.");
                      } finally {
                        setSaving(false);
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}