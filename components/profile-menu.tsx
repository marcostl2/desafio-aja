"use client";

import { type ComponentProps, useId, useRef, useState, useSyncExternalStore } from "react";
import { Building2, ChevronRight, ChevronsUpDown, Moon, Sun, UserRound } from "lucide-react";
import { useTheme } from "next-themes";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { appointments } from "@/lib/aurora-data";

const teamSize = new Set(appointments.map((row) => row.profissional)).size;
const themeOptions = [
  { value: "light", label: "Tema claro", Icon: Sun },
  { value: "dark", label: "Tema escuro", Icon: Moon },
] as const;
const previews = {
  profile: {
    title: "Meu perfil",
    description: "Prévia dos dados da sua conta.",
    fields: [["Nome", "Dra. Helena"], ["Função", "Gestora da clínica"], ["Clínica", "Clínica Aurora"]],
  },
  clinic: {
    title: "Dados da clínica",
    description: "Prévia do cadastro da clínica.",
    fields: [["Nome", "Clínica Aurora"], ["Área", "Estética"], ["Equipe", `${teamSize} profissionais`]],
  },
} as const;

function ProfileAvatar() {
  return (
    <Avatar>
      <AvatarImage src="/avatars/dra-helena.jpg" alt="" />
      <AvatarFallback>DH</AvatarFallback>
    </Avatar>
  );
}

// The theme provider tracks later changes. The server cannot read the saved preference.
const subscribeToHydration = () => () => {};

function ThemeControl() {
  const { theme, setTheme } = useTheme();
  const selectedTheme = useSyncExternalStore(subscribeToHydration, () => theme, () => undefined);
  const themeLabelId = useId();
  return (
    <div className="profile-theme-row">
      <span id={themeLabelId}>Tema</span>
      <TooltipProvider delay={300}>
        <ToggleGroup
          aria-labelledby={themeLabelId}
          className="profile-theme-options primary-selection"
          value={selectedTheme ? [selectedTheme] : []}
          onValueChange={([value]) => { if (value) setTheme(value); }}
        >
          {themeOptions.map(({ value, label, Icon }) => (
            <Tooltip key={value}>
              <TooltipTrigger render={<ToggleGroupItem value={value} aria-label={label} />}>
                <Icon aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent sideOffset={6}>{label}</TooltipContent>
            </Tooltip>
          ))}
        </ToggleGroup>
      </TooltipProvider>
    </div>
  );
}

function AccountDetails({ section, finalFocus }: {
  section: keyof typeof previews;
  finalFocus?: ComponentProps<typeof DialogContent>["finalFocus"];
}) {
  const { title, description, fields } = previews[section];
  return (
    <DialogContent showCloseButton={false} finalFocus={finalFocus}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <dl className="profile-details">
        {fields.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Fechar</DialogClose>
      </DialogFooter>
    </DialogContent>
  );
}

export function MenuAccountSettings() {
  return (
    <div className="menu-group">
      <Dialog>
        <DialogTrigger className="menu-account-row">
          <ProfileAvatar />
          <span className="menu-identity">
            <span>Meu perfil</span>
            <small>Dra. Helena</small>
          </span>
          <ChevronRight aria-hidden="true" />
        </DialogTrigger>
        <AccountDetails section="profile" />
      </Dialog>
      <Dialog>
        <DialogTrigger className="menu-account-row">
          <span className="menu-account-icon"><Building2 aria-hidden="true" /></span>
          Dados da clínica
          <ChevronRight aria-hidden="true" />
        </DialogTrigger>
        <AccountDetails section="clinic" />
      </Dialog>
      <ThemeControl />
    </div>
  );
}

export function ProfileMenu() {
  const trigger = useRef<HTMLButtonElement>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [preview, setPreview] = useState<keyof typeof previews>("profile");
  const [dialogOpen, setDialogOpen] = useState(false);

  function showPreview(section: keyof typeof previews) {
    setPreview(section);
    setProfileOpen(false);
    setDialogOpen(true);
  }

  return (
    <>
      <Popover open={profileOpen} onOpenChange={setProfileOpen}>
        <PopoverTrigger ref={trigger} className="sidebar-profile" aria-label="Menu da Dra. Helena">
          <ProfileAvatar />
          <span className="sidebar-profile-name">
            <span className="text-sm font-semibold">Dra. Helena</span>
            <span className="text-xs text-muted-foreground">Gestora da clínica</span>
          </span>
          <ChevronsUpDown aria-hidden="true" className="sidebar-profile-indicator" />
        </PopoverTrigger>
        <PopoverContent
          side="top"
          sideOffset={8}
          className="profile-popover w-56 gap-1 rounded-xl p-1.5"
          initialFocus={(interaction) => interaction === "keyboard" || interaction === "touch"}
          finalFocus={() => !dialogOpen}
        >
          <PopoverTitle className="sr-only">Perfil da Dra. Helena</PopoverTitle>
          <ThemeControl />
          <Button variant="ghost" className="profile-option" onClick={() => showPreview("profile")} aria-haspopup="dialog">
            <UserRound aria-hidden="true" /> Meu perfil
          </Button>
          <Button variant="ghost" className="profile-option" onClick={() => showPreview("clinic")} aria-haspopup="dialog">
            <Building2 aria-hidden="true" /> Dados da clínica
          </Button>
        </PopoverContent>
      </Popover>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AccountDetails section={preview} finalFocus={trigger} />
      </Dialog>
    </>
  );
}
