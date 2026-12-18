import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { LogOut, Settings, UserRound } from "lucide-react";
import type { User } from "../../shared/types";

export function ProfileMenu({
  user,
  photo,
  onPhotoChange,
  onSettings,
  onSignOut,
}: {
  user: User;
  photo: string;
  onPhotoChange: (photo: string) => void;
  onSettings: () => void;
  onSignOut: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const photoKey = `peoplehub.profile-photo.${user.id}`;
  const initials =
    user.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U";

  useEffect(() => {
    setOpen(false);
    setError("");
    try {
      onPhotoChange(localStorage.getItem(photoKey) ?? "");
    } catch {
      onPhotoChange("");
      setError("Could not load your saved profile photo.");
    }
  }, [photoKey, onPhotoChange]);

  useEffect(() => {
    if (!open) return;
    function closeOnOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target)
      )
        setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  async function changePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/gif", "image/webp"].includes(
        file.type,
      )
    ) {
      setError("Choose a JPG, PNG, GIF, or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Profile photos must be 2 MB or smaller.");
      event.target.value = "";
      return;
    }
    try {
      const photoData = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          typeof reader.result === "string"
            ? resolve(reader.result)
            : reject(new Error("Could not read the selected image."));
        reader.onerror = () =>
          reject(
            reader.error ?? new Error("Could not read the selected image."),
          );
        reader.readAsDataURL(file);
      });
      localStorage.setItem(photoKey, photoData);
      onPhotoChange(photoData);
      setError("");
      setOpen(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save your profile photo.",
      );
    } finally {
      event.target.value = "";
    }
  }

  return (
    <div className="profile-menu" ref={menuRef}>
      <button
        className="profile-trigger"
        aria-label="Open profile menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="avatar">
          {photo ? <img src={photo} alt="" /> : initials}
        </span>
      </button>
      {open && (
        <div className="profile-dropdown" role="menu">
          <div className="profile-menu-user">
            <strong>{user.name}</strong>
            <small>{user.email}</small>
          </div>
          <input
            ref={photoInputRef}
            className="profile-photo-input"
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            onChange={changePhoto}
          />
          <button
            type="button"
            role="menuitem"
            onClick={() => photoInputRef.current?.click()}
          >
            <UserRound size={16} />
            Change profile photo
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onSettings();
            }}
          >
            <Settings size={16} />
            Settings
          </button>
          <div className="profile-menu-divider" />
          <button
            type="button"
            role="menuitem"
            className="profile-signout"
            onClick={() => {
              setOpen(false);
              onSignOut();
            }}
          >
            <LogOut size={16} />
            Sign out
          </button>
          {error && (
            <p className="profile-menu-error" role="alert">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
