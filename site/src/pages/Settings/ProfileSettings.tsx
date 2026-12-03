import { useEffect, useRef, useState } from "react";
import {
  Box,
  Flex,
  Heading,
  Text,
  Separator,
  TextField,
  Button,
  Avatar,
} from "@radix-ui/themes";
import { Icon } from "@iconify/react/offline";
import { FormItem } from "../../components/FormItem";
import pb from "../../lib/pocketbase";
import { getGravatarUrl } from "../../lib/gravatar";
import { formatTimeAgo } from "../../lib/format";
import { notifyError } from "../../lib/notify";
import { ChangePasswordDialog } from "./ChangePasswordDialog";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

export function ProfileSettings() {
  const { t, i18n } = useTranslation();
  const [nickname, setNickname] = useState(
    pb.authStore.record?.nickname || ""
  );
  const [email, setEmail] = useState(pb.authStore.record?.email || "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  // Get the timestamp for password last changed
  const getPasswordChangeTimestamp = () => {
    const record = pb.authStore.record;
    if (!record) return null;

    // Use passwordChangedAt if available, otherwise fall back to updated
    return record.passwordChangedAt || record.updated || null;
  };

  // Helper to get current avatar URL
  const getAvatarUrl = () => {
    if (avatarPreview) return avatarPreview;
    if (pb.authStore.record?.avatar) {
      return pb.files.getURL(pb.authStore.record, pb.authStore.record.avatar);
    }
    return getGravatarUrl(pb.authStore.record?.email || "", 200);
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    if (!pb.authStore.model) return;
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("nickname", nickname);
      // Email updates often require verification in PB, but we'll try updating it.
      // If email changes, PB might require token re-auth or email confirm.
      if (email !== pb.authStore.model.email) {
        formData.append("email", email);
      }

      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const updated = await pb.collection("fh_users").update(pb.authStore.record!.id, formData);
      // Saving the record into the auth store re-renders everything that shows the user.
      pb.authStore.save(pb.authStore.token, updated);
      setAvatarFile(null);
      setAvatarPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      toast.success(t("settings.profileUpdateSuccess"));
    } catch (error) {
      notifyError(t("settings.profileUpdateFailed"), error);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setNickname(pb.authStore.record?.nickname || "");
    setEmail(pb.authStore.record?.email || "");
    setAvatarFile(null);
    setAvatarPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <Flex direction="column" gap="4" className="settings-form-narrow">
      <Heading size="4">{t("settings.userProfile")}</Heading>

      <Separator size="4" />

      {/* Avatar */}
      <Flex align="center" gap="4" wrap="wrap">
        <Avatar
          size="5"
          src={getAvatarUrl()}
          fallback={nickname.charAt(0).toUpperCase() || "U"}
          radius="full"
          style={{ objectFit: "cover" }}
        />
        <Flex direction="column" gap="1" align="start">
          <Text size="2" weight="medium">
            {t("settings.avatarLabel")}
          </Text>
          <Button type="button" variant="soft" color="gray" size="2" onClick={handleAvatarClick}>
            <Icon icon="lucide:upload" width="14" height="14" />
            {t("settings.changeAvatar")}
          </Button>
        </Flex>
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: "none" }}
          accept="image/*"
          onChange={handleFileChange}
        />
      </Flex>

      <Separator size="4" />

      {/* Personal Information */}
      <Box>
        <Text size="3" weight="bold" mb="3" style={{ display: "block" }}>
          {t("settings.personalInformation")}
        </Text>

        <Flex direction="column" gap="3">
          <FormItem label={t("settings.displayName")} required>
            <TextField.Root
              placeholder={t("settings.enterDisplayName")}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              size="2"
            />
          </FormItem>

          <FormItem label={t("settings.emailAddress")} required>
            <TextField.Root
              placeholder={t("settings.emailPlaceholder")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              size="2"
              type="email"
            />
            <Text size="1" color="gray" mt="1" style={{ display: "block" }}>
              {t("settings.emailDescription")}
            </Text>
          </FormItem>
        </Flex>
      </Box>

      <Separator size="4" />

      {/* Security Settings */}
      <Box>
        <Text size="3" weight="bold" mb="3" style={{ display: "block" }}>
          {t("settings.security")}
        </Text>

        <Flex justify="between" align="center" gap="3" wrap="wrap">
          <Box>
            <Text size="2" weight="medium" mb="1" style={{ display: "block" }}>
              {t("settings.password")}
            </Text>
            <Text size="2" color="gray">
              {t("settings.lastChanged")} {formatTimeAgo(getPasswordChangeTimestamp(), i18n.language, t)}
            </Text>
          </Box>
          <Button variant="soft" size="2" onClick={() => setIsPasswordDialogOpen(true)}>
            {t("settings.changePassword")}
          </Button>
        </Flex>
      </Box>

      <Separator size="4" />

      {/* Save Button */}
      <Flex justify="end" gap="3">
        <Button variant="soft" color="gray" size="2" onClick={handleReset} disabled={saving}>
          {t("common.reset")}
        </Button>
        <Button size="2" onClick={handleSave} disabled={saving}>
          {saving ? (
            <Icon icon="lucide:loader-circle" width="16" height="16" className="animate-spin" />
          ) : (
            <Icon icon="lucide:check" width="16" height="16" />
          )}
          {saving ? t("settings.saving") : t("settings.saveChanges")}
        </Button>
      </Flex>

      <ChangePasswordDialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen} />
    </Flex>
  );
}
