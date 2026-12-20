import { MessageSquare, Link2, FileText } from 'lucide-react';

export const MAX_INPUT_CHARS = 12000;

export const TABS = [
  {
    id: 'sms',
    label: 'SMS / Xabar',
    icon: MessageSquare,
    multiline: true,
    placeholder: "Gumonli SMS, xabar yoki reklama matnini shu yerga joylang...",
  },
  {
    id: 'url',
    label: 'Havola',
    icon: Link2,
    multiline: false,
    placeholder: 'https://example.uz/...',
  },
  {
    id: 'contract',
    label: 'Shartnoma',
    icon: FileText,
    multiline: true,
    placeholder: "Shartnoma matnini (yoki uning kerakli qismini) shu yerga joylang...",
  },
];

export const TAB_LABELS = Object.fromEntries(TABS.map((t) => [t.id, t.label]));
