/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'
import {
  Body,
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

interface ContactRequestProps {
  nome?: string
  cognome?: string
  email?: string
  telefono?: string
  corso?: string
  messaggio?: string
}

const BRAND = '#163B67'
const TEXT = '#55575d'

const ContactRequestEmail = ({
  nome = '',
  cognome = '',
  email = '',
  telefono = '',
  corso = '',
  messaggio = '',
}: ContactRequestProps) => (
  <Html lang="it" dir="ltr">
    <Head />
    <Preview>Nuova richiesta di contatto da {nome} {cognome}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Nuova richiesta di contatto</Heading>
        <Text style={text}>
          Hai ricevuto una nuova richiesta dal modulo Contatti del sito SSML Gregorio VII.
        </Text>
        <Hr style={divider} />
        <Text style={label}>Nome e cognome</Text>
        <Text style={value}>
          {nome} {cognome}
        </Text>

        <Text style={label}>Email</Text>
        <Text style={value}>
          <Link href={`mailto:${email}`} style={link}>
            {email}
          </Link>
        </Text>

        {telefono && (
          <>
            <Text style={label}>Telefono</Text>
            <Text style={value}>
              <Link href={`tel:${telefono.replace(/\s+/g, '')}`} style={link}>
                {telefono}
              </Link>
            </Text>
          </>
        )}

        {corso && (
          <>
            <Text style={label}>Corso di interesse</Text>
            <Text style={value}>{corso}</Text>
          </>
        )}

        {messaggio && (
          <>
            <Text style={label}>Messaggio</Text>
            <Text style={value}>{messaggio}</Text>
          </>
        )}

        <Hr style={divider} />
        <Text style={footer}>
          Richiesta inviata da SSML Gregorio VII — non rispondere a questo indirizzo.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: ContactRequestEmail,
  subject: 'Nuova richiesta di contatto — SSML Gregorio VII',
  displayName: 'Notifica richiesta contatto',
  previewData: {
    nome: 'Mario',
    cognome: 'Rossi',
    email: 'mario.rossi@example.com',
    telefono: '+39 333 123 4567',
    corso: 'Laurea Triennale L-12',
    messaggio: 'Vorrei ricevere maggiori informazioni sui corsi.',
  },
  to: 'orientamento@gregoriosettimo.eu',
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
const label = {
  fontSize: '11px',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.08em',
  color: '#9ca3af',
  margin: '16px 0 4px',
}
const value = {
  fontSize: '14px',
  color: '#1f2937',
  lineHeight: '1.5',
  margin: '0 0 12px',
}
const link = { color: BRAND, textDecoration: 'underline' }
const divider = { borderColor: '#e5e7eb', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#9ca3af', margin: '30px 0 0' }
