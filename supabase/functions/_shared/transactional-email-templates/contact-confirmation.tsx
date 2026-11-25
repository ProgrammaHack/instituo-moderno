/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
  Hr,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface ContactConfirmationProps {
  nome?: string
  cognome?: string
  corso?: string
}

const BRAND = '#163B67'
const TEXT = '#55575d'

const ContactConfirmationEmail = ({
  nome = '',
  cognome = '',
  corso = '',
}: ContactConfirmationProps) => (
  <Html lang="it" dir="ltr">
    <Head />
    <Preview>Abbiamo ricevuto la tua richiesta — ti ricontatteremo presto</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Grazie per averci scritto</Heading>
        <Text style={text}>
          Ciao {nome} {cognome}, abbiamo ricevuto la tua richiesta{corso ? ` per <strong>${corso}</strong>` : ''}.
        </Text>
        <Text style={text}>
          Ti risponderemo entro 24 ore lavorative.
        </Text>
        <Button style={button} href="https://gregoriosettimo.eu/contatti">
          Visita il sito
        </Button>
        <Hr style={divider} />
        <Text style={footer}>
          SSML Gregorio VII — Via Pasquale Stanislao Mancini, 2, 00196 Roma
          <br />
          <Link href="mailto:orientamento@gregoriosettimo.eu" style={linkFooter}>
            orientamento@gregoriosettimo.eu
          </Link>
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: ContactConfirmationEmail,
  subject: 'Abbiamo ricevuto la tua richiesta — SSML Gregorio VII',
  displayName: 'Conferma richiesta contatto',
  previewData: {
    nome: 'Mario',
    cognome: 'Rossi',
    corso: 'Laurea Triennale L-12',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '20px 25px', maxWidth: '560px' }
const h1 = {
  fontSize: '22px',
  fontWeight: 'bold' as const,
  color: BRAND,
  margin: '0 0 20px',
}
const text = {
  fontSize: '14px',
  color: TEXT,
  lineHeight: '1.5',
  margin: '0 0 18px',
}
const button = {
  backgroundColor: BRAND,
  color: '#ffffff',
  fontSize: '14px',
  borderRadius: '4px',
  padding: '12px 20px',
  textDecoration: 'none',
}
const divider = { borderColor: '#e5e7eb', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#9ca3af', lineHeight: '1.5', margin: '0' }
const linkFooter = { color: '#9ca3af', textDecoration: 'underline' }
