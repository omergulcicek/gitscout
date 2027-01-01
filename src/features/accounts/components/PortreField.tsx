import { ExternalLink } from "lucide-react"
import type { ControllerRenderProps } from "react-hook-form"

import type { ProfileFormInput } from "@/schemas/profile.schema"

import { Field, FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { FieldHeading } from "@/features/accounts/components/FieldHeading"
import * as m from "@/paraglide/messages.js"
import { getLocale } from "@/paraglide/runtime.js"

const INPUT_ID = "profile-portre"
const ERROR_ID = "profile-portre-error"

type PortreFieldProps = {
  field: ControllerRenderProps<ProfileFormInput, "portreId">
  error: { message?: string } | undefined
  disabled: boolean
}

/** The ID of the owner's portre.io portrait, which takes the photo's place on their card; empty keeps the photo. */
export function PortreField({ field, error, disabled }: PortreFieldProps) {
  return (
    <Field data-invalid={error ? true : undefined} className="gap-2">
      <FieldHeading
        id="portre-label"
        htmlFor={INPUT_ID}
        label={m.portre_label()}
        info={m.portre_hint()}
      />
      <Input
        {...field}
        id={INPUT_ID}
        placeholder={m.portre_placeholder()}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? ERROR_ID : undefined}
      />
      {error ? <FieldError id={ERROR_ID} errors={[error]} /> : null}
      <a
        href={getLocale() === "tr" ? "https://portre.io/tr" : "https://portre.io"}
        target="_blank"
        rel="noreferrer"
        className="inline-flex w-fit items-center gap-1 rounded-xs text-xs text-balance text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        {m.portre_create()}
        <ExternalLink aria-hidden className="size-3" />
        <span className="sr-only">{m.new_tab()}</span>
      </a>
    </Field>
  )
}
