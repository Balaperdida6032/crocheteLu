"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClientSupabase } from "@/lib/supabase/client";

const AVATAR_BUCKET = process.env.NEXT_PUBLIC_SUPABASE_AVATAR_BUCKET ?? "avatars";

export interface ProfileFormProps {
  email: string;
  initialDisplayName: string;
  initialBio: string;
  initialAvatar: string | null;
}

export function ProfileForm({ email, initialDisplayName, initialBio, initialAvatar }: ProfileFormProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClientSupabase(), []);

  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [bio, setBio] = useState(initialBio);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialAvatar);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const resetChanges = () => {
    setDisplayName(initialDisplayName);
    setBio(initialBio);
    setAvatarUrl(initialAvatar);
    setMessage(null);
    setError(null);
    setIsEditing(false);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isEditing) return;

    setIsSaving(true);
    setError(null);
    setMessage(null);

    const { error: updateError } = await supabase.auth.updateUser({
      data: {
        display_name: displayName.trim(),
        bio: bio.trim(),
        avatar_url: avatarUrl ?? undefined,
      },
    });

    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage("Perfil actualizado correctamente");
      setIsEditing(false);
      router.refresh();
    }

    setIsSaving(false);
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!isEditing) return;

    const file = event.target.files?.[0];
    if (!file) return;

    // Validar tamaño del archivo (2MB máximo)
    if (file.size > 2 * 1024 * 1024) {
      setError("El archivo es demasiado grande. El tamaño máximo es 2MB.");
      return;
    }

    // Validar tipo de archivo
    const allowedTypes = ['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError("Tipo de archivo no válido. Solo se permiten JPG, PNG, SVG y WebP.");
      return;
    }

    setIsUploading(true);
    setError(null);
    setMessage(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError("No se pudo obtener la información del usuario");
        return;
      }

      const fileExt = file.name.split(".").pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage.from(AVATAR_BUCKET).upload(filePath, file, {
        upsert: true,
        cacheControl: '3600',
      });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        setError(`Error al subir la imagen: ${uploadError.message}`);
        setIsUploading(false);
        return;
      }

      const { data: publicUrlData } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(filePath);
      setAvatarUrl(publicUrlData.publicUrl);
      setMessage("Imagen actualizada correctamente");
    } catch (err) {
      console.error('Unexpected error:', err);
      setError("Error inesperado al subir la imagen. Inténtalo de nuevo.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <form
      className="space-y-8"
      onSubmit={handleSubmit}
    >
      <div className="flex justify-end">
        {isEditing ? (
          <div className="flex gap-3">
            <Button onClick={resetChanges} type="button" variant="ghost">
              Cancelar
            </Button>
            <Button disabled={isSaving || isUploading} type="submit">
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isSaving ? "Guardando" : "Guardar cambios"}
            </Button>
          </div>
        ) : (
          <Button
            onClick={() => {
              setIsEditing(true);
              setMessage(null);
              setError(null);
            }}
            type="button"
            variant="outline"
          >
            Editar perfil
          </Button>
        )}
      </div>

      <section className="flex flex-col gap-6 md:flex-row md:items-center">
        <div className="relative h-28 w-28 overflow-hidden rounded-full border border-border bg-muted">
          {avatarUrl ? (
            <Image alt={displayName || email} fill className="object-cover" src={avatarUrl} />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-lg font-semibold text-muted-foreground">
              {email.slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-3">
          <div>
            <Label className="text-sm font-medium text-muted-foreground">Foto de perfil</Label>
            <p className="text-xs text-muted-foreground">
              Formatos admitidos: JPG, PNG, SVG. Tamaño máximo recomendado 2 MB.
            </p>
          </div>
          <div>
            <Label
              className={`flex w-fit items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium ${
                isEditing ? "cursor-pointer text-foreground hover:bg-muted" : "cursor-not-allowed text-muted-foreground opacity-60"
              }`}
              htmlFor="avatar-upload"
            >
              {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {isUploading ? "Subiendo..." : "Subir imagen"}
            </Label>
            <input
              accept="image/*"
              className="hidden"
              disabled={!isEditing}
              id="avatar-upload"
              onChange={handleAvatarChange}
              type="file"
            />
          </div>
        </div>
      </section>

      <section className="grid gap-6">
        <div className="grid gap-2">
          <Label htmlFor="displayName">Nombre para mostrar</Label>
          <Input
            disabled={!isEditing}
            id="displayName"
            placeholder="Tu nombre"
            readOnly={!isEditing}
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Correo</Label>
          <Input id="email" readOnly value={email} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="bio">Descripcion</Label>
          <Textarea
            disabled={!isEditing}
            id="bio"
            placeholder="Contanos un poco sobre vos..."
            readOnly={!isEditing}
            rows={4}
            value={bio}
            onChange={(event) => setBio(event.target.value)}
          />
        </div>
      </section>

      {error ? (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-primary">{message}</p>
      ) : null}
    </form>
  );
}

