import type { ReactElement } from 'npm:react@18.3.1'
import { template as contactRequest } from './contact-request.tsx'
import { template as contactConfirmation } from './contact-confirmation.tsx'

export interface TemplateEntry {
  component: (props: Record<string, any>) => ReactElement
  subject: string | ((data: Record<string, any>) => string)
  displayName?: string
  previewData?: Record<string, any>
  to?: string
}

export const TEMPLATES: Record<string, TemplateEntry> = {
  'contact-request': contactRequest,
  'contact-confirmation': contactConfirmation,
}
