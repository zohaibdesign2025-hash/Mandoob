import type { ReactNode } from 'react';

interface ProviderLogoProps {
  id: string;
  name?: string;
  brandColor?: string;
  badgeText?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: 'w-4 h-4',
  md: 'w-9 h-9',
  lg: 'w-10 h-10',
};

function renderBrandSvg(key: string): ReactNode | null {
  switch (key) {
    /* ── SMS & WHATSAPP GATEWAYS (34) ── */
    case 'whatsapp':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#25D366" />
          <path
            d="M20 8.8c-6.1 0-11.1 4.9-11.1 11 0 1.9.5 3.8 1.5 5.4L8.8 31l6-1.6c1.6.9 3.4 1.3 5.2 1.3 6.1 0 11.1-4.9 11.1-11S26.1 8.8 20 8.8z"
            fill="none"
            stroke="#fff"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M16.2 14.9c-.3-.6-.6-.6-.9-.6h-.7c-.3 0-.7.1-1 .5-.4.4-1.3 1.3-1.3 3.1s1.3 3.6 1.5 3.9c.2.3 2.6 4.1 6.4 5.6 3.1 1.2 3.8 1 4.5.9.7-.1 2.2-.9 2.5-1.8.3-.9.3-1.6.2-1.8-.1-.2-.4-.3-.8-.5s-2.2-1.1-2.5-1.2c-.3-.1-.6-.2-.8.2-.2.4-.9 1.2-1.1 1.4-.2.2-.4.3-.8.1-.4-.2-1.6-.6-3.1-1.9-1.1-1-1.9-2.3-2.1-2.7-.2-.4 0-.6.2-.8.2-.2.4-.4.6-.6.2-.2.2-.4.3-.6.1-.2.1-.5 0-.7-.1-.2-.8-2-1.2-2.7z"
            fill="#fff"
          />
        </svg>
      );

    case 'twilio':
    case 'int-mask-twilio':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#F22F46" />
          <circle cx="20" cy="20" r="10.2" fill="none" stroke="#fff" strokeWidth="2.6" />
          <circle cx="16.4" cy="16.4" r="2.2" fill="#fff" />
          <circle cx="23.6" cy="16.4" r="2.2" fill="#fff" />
          <circle cx="16.4" cy="23.6" r="2.2" fill="#fff" />
          <circle cx="23.6" cy="23.6" r="2.2" fill="#fff" />
        </svg>
      );

    case 'smshubs':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <circle cx="13" cy="27" r="2.6" fill="#84CC16" />
          <path d="M11 20.5a8.5 8.5 0 0 1 8.5 8.5" fill="none" stroke="#84CC16" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M10 15.2A14.8 14.8 0 0 1 24.8 30" fill="none" stroke="#65A30D" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M9.5 10.2A20.3 20.3 0 0 1 29.8 30.5" fill="none" stroke="#A3E635" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'e-bulksms':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <line x1="20" y1="20" x2="12" y2="11" stroke="#84CC16" strokeWidth="2.2" />
          <line x1="20" y1="20" x2="29" y2="13" stroke="#84CC16" strokeWidth="2.2" />
          <line x1="20" y1="20" x2="30" y2="25" stroke="#84CC16" strokeWidth="2.2" />
          <line x1="20" y1="20" x2="17" y2="30" stroke="#84CC16" strokeWidth="2.2" />
          <line x1="20" y1="20" x2="9.5" y2="23" stroke="#84CC16" strokeWidth="2.2" />
          <circle cx="20" cy="20" r="4.8" fill="#65A30D" />
          <circle cx="12" cy="11" r="3" fill="#84CC16" />
          <circle cx="29" cy="13" r="2.7" fill="#A3E635" />
          <circle cx="30" cy="25" r="2.5" fill="#65A30D" />
          <circle cx="17" cy="30" r="2.8" fill="#84CC16" />
          <circle cx="9.5" cy="23" r="2.3" fill="#A3E635" />
        </svg>
      );

    case 'advantasms':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <path d="M18.5 7L7 32h6.2l5.3-12.5L22.4 28l-5.6-1.5 2.4 5.5H33L21.5 7h-3z" fill="#0B3B8C" />
          <path d="M21.5 7L19 14l7.6 18H33L21.5 7z" fill="#0284C7" />
          <path d="M9.5 32l4.8-11 2.2 4.8L13.2 32H9.5z" fill="#F97316" />
        </svg>
      );

    case 'smso':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect x="3" y="13" width="34" height="14" rx="4" fill="#EFF6FF" stroke="#DBEAFE" strokeWidth="1" />
          <text
            x="20"
            y="23.5"
            textAnchor="middle"
            fontFamily="Inter, system-ui, sans-serif"
            fontSize="10.5"
            fontWeight="800"
            letterSpacing="-0.3"
            fill="#2563EB"
          >
            smso
          </text>
        </svg>
      );

    case 'sparrow-sms':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <circle cx="20" cy="20" r="15.5" fill="#F97316" />
          <path
            d="M12.5 27.5l7-8.5c1.1-1.3 1-3.3 2.7-4.8 1.4-1.2 3.3-1.6 5.2-1.2-1 .8-1.4 1.6-1.2 2.4.9.3 1.8.2 2.6-.1-.8 1.2-1.8 1.8-3 1.9-.6 3.5-2.8 6.4-6.3 7.7-2 .7-4.1.6-6.2 2.6h-.8z"
            fill="#111827"
          />
          <circle cx="24" cy="14.3" r="0.8" fill="#F97316" />
        </svg>
      );

    case 'infobip':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#FF5A00" />
          <rect x="10.5" y="10.5" width="19" height="19" rx="5.5" fill="none" stroke="#fff" strokeWidth="2.8" />
          <rect x="16" y="15.5" width="8" height="9" rx="2.8" fill="none" stroke="#fff" strokeWidth="2.5" />
          <circle cx="20" cy="20" r="1.4" fill="#fff" />
        </svg>
      );

    case 'jormall':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <circle cx="20" cy="20" r="14" fill="none" stroke="#0EA5E9" strokeWidth="2.4" />
          <ellipse cx="20" cy="20" rx="6.5" ry="14" fill="none" stroke="#0284C7" strokeWidth="1.6" />
          <line x1="6.5" y1="20" x2="33.5" y2="20" stroke="#0284C7" strokeWidth="1.6" />
          <rect x="9" y="16" width="22" height="8" rx="2" fill="#fff" />
          <text x="20" y="22.3" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="6.4" fontWeight="800" fill="#0F172A">
            JorMall
          </text>
          <circle cx="29" cy="11" r="2.2" fill="#EF4444" />
        </svg>
      );

    case 'mandoob-sms':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#001036" />
          <path
            d="M11 13.5A3.5 3.5 0 0 1 14.5 10h11a3.5 3.5 0 0 1 3.5 3.5v8.5a3.5 3.5 0 0 1-3.5 3.5H18l-5 4v-4h-1.5A1 1 0 0 1 11 24.5v-11z"
            fill="none"
            stroke="#7BFA00"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M21 13.2l-3.8 5.3h3l-.8 4.2 3.8-5.3h-3l.8-4.2z" fill="#7BFA00" />
        </svg>
      );

    case 'jpesa':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <path d="M20 7L7.5 14.5h25L20 7z" fill="#0284C7" />
          <rect x="9" y="15.5" width="22" height="2.2" fill="#0369A1" />
          <rect x="10.5" y="18.8" width="3.2" height="9" fill="#0284C7" />
          <rect x="15.8" y="18.8" width="3.2" height="9" fill="#0284C7" />
          <rect x="21" y="18.8" width="3.2" height="9" fill="#0284C7" />
          <rect x="26.3" y="18.8" width="3.2" height="9" fill="#0284C7" />
          <rect x="7.5" y="28.8" width="25" height="3" rx="1" fill="#0369A1" />
        </svg>
      );

    case 'msg91':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#1E40AF" />
          <path d="M8.5 16l22.5-6-5.5 20.5-6.2-6.8L8.5 16z" fill="#fff" />
          <path d="M19.3 23.7l11.7-13.7-16.2 11.4 4.5 2.3z" fill="#BFDBFE" />
          <text x="20" y="34.5" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="6" fontWeight="800" fill="#DBEAFE">
            MSG91
          </text>
        </svg>
      );

    case 'veevo-tech':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <path d="M8 14l6 13.5L21 14" fill="none" stroke="#0284C7" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M21 14h11" stroke="#0EA5E9" strokeWidth="3" strokeLinecap="round" />
          <path d="M26.5 14v13.5" stroke="#0369A1" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M11 28.5c5.5-2.5 12-2.5 18 0" fill="none" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'l-sim':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect x="13" y="13" width="12" height="14" rx="2.5" fill="#FACC15" />
          <text x="20" y="24" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="11.5" fontWeight="900" fill="#111827" letterSpacing="-0.5">
            LSiM
          </text>
        </svg>
      );

    case 'send-pulse':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#009FA8" />
          <path
            d="M6.5 21.5h6.5l2.8-6.5 4.2 13 3.6-10 2.2 3.5h7.7"
            fill="none"
            stroke="#fff"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'smsala':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <circle cx="20" cy="20" r="15.5" fill="#EC4899" />
          <path
            d="M12 18c0-4 3.6-7 8-7s8 3 8 7-3.6 7-8 7c-1.2 0-2.4-.2-3.4-.6L12 27.5v-4.2A6.6 6.6 0 0 1 12 18z"
            fill="#1E293B"
          />
          <circle cx="16.5" cy="18" r="1.4" fill="#fff" />
          <circle cx="20" cy="18" r="1.4" fill="#fff" />
          <circle cx="23.5" cy="18" r="1.4" fill="#fff" />
        </svg>
      );

    case 'sms-gateway':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <path
            d="M10.5 20a9.5 9.5 0 1 1 19 0v3.2a4.5 4.5 0 0 1-4.5 4.5H22"
            fill="none"
            stroke="#1E293B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <rect x="7" y="17.5" width="4.5" height="7.5" rx="2" fill="#F59E0B" />
          <rect x="28.5" y="17.5" width="4.5" height="7.5" rx="2" fill="#F59E0B" />
          <circle cx="20" cy="20" r="6" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.6" />
          <text x="20" y="22.1" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="5.4" fontWeight="800" fill="#B45309">
            SMS
          </text>
        </svg>
      );

    case 'our-sms':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <path
            d="M9 12a3 3 0 0 1 3-3h16a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H16l-5 4v-4h-0a2 2 0 0 1-2-2V12z"
            fill="#F8FAFC"
            stroke="#334155"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M13 18c2.2-3 4.8-3 7 0s4.8 3 7 0" fill="none" stroke="#0F766E" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="16.5" cy="14" r="1.2" fill="#0F766E" />
          <circle cx="23.5" cy="14" r="1.2" fill="#0F766E" />
        </svg>
      );

    case 'dexatel':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#1D63ED" />
          <rect x="10" y="11" width="3.5" height="18" rx="1.4" fill="#fff" />
          <path
            d="M17.5 11h5a8 8 0 0 1 8 8v2a8 8 0 0 1-8 8h-5V11zm3.6 3.6v10.8h1.4a4.4 4.4 0 0 0 4.4-4.4v-2a4.4 4.4 0 0 0-4.4-4.4h-1.4z"
            fill="#fff"
          />
        </svg>
      );

    case '8x8':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#E11D2B" />
          <text
            x="20"
            y="25.2"
            textAnchor="middle"
            fontFamily="Inter, system-ui, sans-serif"
            fontSize="14.5"
            fontWeight="900"
            letterSpacing="-0.5"
            fill="#fff"
          >
            8×8
          </text>
        </svg>
      );

    case 'm360':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect x="6" y="13" width="11" height="14" rx="2.5" fill="#0284C7" />
          <text x="11.5" y="23" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="800" fill="#fff">
            m
          </text>
          <text x="27" y="23.5" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="10" fontWeight="800" fill="#0369A1">
            360
          </text>
        </svg>
      );

    case 'text-marketer':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <path
            d="M7 11a4 4 0 0 1 4-4h18a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H17l-6.5 5v-5H11a4 4 0 0 1-4-4V11z"
            fill="#FBBF24"
          />
          <text
            x="20"
            y="21.5"
            textAnchor="middle"
            fontFamily="Inter, system-ui, sans-serif"
            fontSize="10.5"
            fontWeight="800"
            fill="#fff"
          >
            text
          </text>
        </svg>
      );

    case 'best-sms-bulk':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <circle cx="20" cy="20" r="12.5" fill="none" stroke="#FED7AA" strokeWidth="2.4" />
          <path d="M20 7.5a12.5 12.5 0 0 1 11.4 7.4" fill="none" stroke="#F97316" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M20 32.5a12.5 12.5 0 0 1-11.2-7" fill="none" stroke="#0EA5E9" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="20" cy="7.5" r="3" fill="#F97316" />
          <circle cx="31.4" cy="15" r="2.8" fill="#FBBF24" />
          <circle cx="26" cy="31" r="2.6" fill="#0EA5E9" />
          <circle cx="9.2" cy="25.5" r="2.8" fill="#0284C7" />
        </svg>
      );

    case 'bulk-it':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <circle cx="20" cy="20" r="15.5" fill="#111827" />
          <text
            x="20"
            y="26.5"
            textAnchor="middle"
            fontFamily="Inter, system-ui, sans-serif"
            fontSize="19"
            fontWeight="900"
            fill="#fff"
          >
            B
          </text>
        </svg>
      );

    case 'waapi':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <circle cx="20" cy="20" r="15.5" fill="#16A34A" />
          <circle cx="20" cy="20" r="11.5" fill="none" stroke="#111827" strokeWidth="1.8" opacity="0.85" />
          <path
            d="M16.2 14.8c-.3-.6-.6-.6-.9-.6h-.7c-.3 0-.7.1-1 .5-.4.4-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.9 6 5.3 2.9 1.1 3.5.9 4.2.8.6-.1 2-.8 2.3-1.7.3-.8.3-1.5.2-1.7-.1-.2-.4-.3-.8-.5s-2-1-2.3-1.1c-.3-.1-.5-.2-.8.2-.2.4-.9 1.1-1.1 1.3-.2.2-.4.2-.8.1-.4-.2-1.5-.6-2.9-1.8-1-1-1.7-2.2-1.9-2.5-.2-.4 0-.6.2-.7.2-.2.4-.4.5-.6.2-.2.2-.4.3-.6.1-.2.1-.4 0-.6-.1-.2-.8-1.9-1.1-2.6z"
            fill="#fff"
          />
        </svg>
      );

    case 'telnyx':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <path
            d="M20 7L7.5 31h7l5.5-11 5.5 11h7L20 7z"
            fill="#00C08B"
            stroke="#00C08B"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M14.5 31l5.5-11 2.8 5.6L19 31h-4.5z" fill="#009E73" />
          <path d="M12.5 23.5h15" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'etisalcom':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect x="6" y="13" width="28" height="14" rx="4" fill="#FFF7ED" stroke="#FED7AA" strokeWidth="1" />
          <rect x="9" y="17.5" width="7" height="5" rx="1.5" fill="#DC2626" />
          <text x="25.5" y="22.3" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="6" fontWeight="800" fill="#EA580C">
            Etisal
          </text>
        </svg>
      );

    case 'signalwire':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <path d="M10 20l10-10 4.5 4.5L19 20l5.5 5.5L20 30 10 20z" fill="#0066FF" />
          <path d="M30 20L20 30l-4.5-4.5L21 20l-5.5-5.5L20 10l10 10z" fill="#E11D48" opacity="0.88" />
          <polygon points="20,15.5 24.5,20 20,24.5 15.5,20" fill="#fff" />
        </svg>
      );

    case 'mandoob-whatsapp':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <polygon points="20,5 33,12.5 33,27.5 20,35 7,27.5 7,12.5" fill="#0284C7" />
          <polygon points="20,8 30,13.8 30,26.2 20,32 10,26.2 10,13.8" fill="#001036" />
          <path d="M14.5 16.5A2.5 2.5 0 0 1 17 14h6a2.5 2.5 0 0 1 2.5 2.5v5A2.5 2.5 0 0 1 23 24h-4l-3 2.5V24h-1.5v-7.5z" fill="#7BFA00" />
        </svg>
      );

    case 'datasoft':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <path d="M8 14h16a6 6 0 0 1 0 12H8V14zm4.5 4v4H23a2 2 0 0 0 0-4H12.5z" fill="#F97316" />
          <circle cx="28" cy="14" r="3.2" fill="#0EA5E9" />
          <rect x="8" y="28.5" width="14" height="2.4" rx="1.2" fill="#334155" />
        </svg>
      );

    case 'smsglobal':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#4FD1C5" />
          <path d="M13 21.5a4 4 0 1 1 4-4v3c0 3.2-1.8 5.2-4.8 6l-.8-1.9c1.8-.5 2.6-1.5 2.7-3.1H13z" fill="#fff" />
          <path d="M22.5 21.5a4 4 0 1 1 4-4v3c0 3.2-1.8 5.2-4.8 6l-.8-1.9c1.8-.5 2.6-1.5 2.7-3.1h-1.1z" fill="#fff" />
        </svg>
      );

    case 'maxab':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#1D70D8" />
          <path
            d="M11 20c0-3.3 2.4-5.5 5-5.5 3.1 0 4.8 3.6 4.8 5.5 0 1.9 1.7 5.5 4.8 5.5 2.6 0 4.4-2.2 4.4-5.5s-1.8-5.5-4.4-5.5c-3.1 0-4.8 3.6-4.8 5.5 0 1.9-1.7 5.5-4.8 5.5-2.6 0-5-2.2-5-5.5z"
            fill="none"
            stroke="#fff"
            strokeWidth="2.6"
          />
        </svg>
      );

    case 'ringcentral':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect x="6" y="6" width="28" height="28" rx="6" fill="#fff" stroke="#FF7A00" strokeWidth="3.2" />
          <rect x="11.5" y="11.5" width="17" height="17" rx="3.5" fill="none" stroke="#0073AE" strokeWidth="2.8" />
          <path d="M16 15.5h5.2a3.3 3.3 0 0 1 0 6.6H18l4.5 5.2" fill="none" stroke="#0073AE" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="16" y1="15.5" x2="16" y2="27.3" stroke="#0073AE" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );

    case 'ileti-merkezi':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <line x1="10" y1="11" x2="29" y2="30" stroke="#A21CAF" strokeWidth="3.8" strokeLinecap="round" />
          <line x1="15" y1="9" x2="31" y2="25" stroke="#D946EF" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="29" y1="10" x2="10" y2="29" stroke="#334155" strokeWidth="3.8" strokeLinecap="round" />
          <circle cx="11" cy="20" r="2.2" fill="#A21CAF" />
          <circle cx="29" cy="20" r="2.2" fill="#334155" />
        </svg>
      );

    /* ── EMAIL GATEWAYS (5) ── */
    case 'gmail':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect x="5" y="10" width="30" height="20" rx="3" fill="#fff" stroke="#E2E8F0" strokeWidth="1" />
          <path d="M5 13v14a3 3 0 0 0 3 3h3V17.5l9 6.7 9-6.7V30h3a3 3 0 0 0 3-3V13l-15 11.2L5 13z" fill="#EA4335" />
          <path d="M5 13a3 3 0 0 1 5.1-2.1L11 11.6V30H8a3 3 0 0 1-3-3V13z" fill="#4285F4" />
          <path d="M35 13a3 3 0 0 0-5.1-2.1L29 11.6V30h3a3 3 0 0 0 3-3V13z" fill="#34A853" />
          <path d="M29 11.6l.9-.7A3 3 0 0 1 35 13l-6 4.5v-5.9z" fill="#FBBC04" />
        </svg>
      );

    case 'smtp':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#334155" />
          <rect x="8" y="12" width="24" height="16" rx="2.5" fill="none" stroke="#fff" strokeWidth="2.2" />
          <path d="M8.5 13.5L20 22l11.5-8.5" fill="none" stroke="#7BFA00" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'sendgrid':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect x="6" y="15.3" width="9.3" height="9.3" fill="#99E1F4" />
          <rect x="15.3" y="15.3" width="9.3" height="9.3" fill="#1A82E2" />
          <rect x="15.3" y="6" width="9.3" height="9.3" fill="#99E1F4" />
          <rect x="24.6" y="6" width="9.3" height="9.3" fill="#1A82E2" />
          <rect x="24.6" y="15.3" width="9.3" height="9.3" fill="#00B3E3" />
          <rect x="6" y="24.6" width="9.3" height="9.3" fill="#1A82E2" />
          <rect x="15.3" y="24.6" width="9.3" height="9.3" fill="#00B3E3" />
        </svg>
      );

    case 'mailgun':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <circle cx="20" cy="20" r="14" fill="none" stroke="#D33922" strokeWidth="3" />
          <circle cx="20" cy="20" r="8.2" fill="none" stroke="#D33922" strokeWidth="2.6" />
          <circle cx="20" cy="20" r="3" fill="#D33922" />
          <path d="M28.2 20v6.5a3 3 0 0 1-3 3" fill="none" stroke="#D33922" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'ses':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#232F3E" />
          <rect x="10" y="11" width="20" height="13" rx="2" fill="none" stroke="#FF9900" strokeWidth="2" />
          <path d="M10.5 12.5L20 19l9.5-6.5" fill="none" stroke="#FF9900" strokeWidth="2" strokeLinecap="round" />
          <path d="M9 28c6.5 4.2 15.5 4.2 22 0" fill="none" stroke="#FF9900" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    /* ── MAP SERVICES (3) ── */
    case 'google':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <path d="M20 6c-5.8 0-10.5 4.6-10.5 10.3 0 7.7 10.5 18.2 10.5 18.2s10.5-10.5 10.5-18.2C30.5 10.6 25.8 6 20 6z" fill="#EA4335" />
          <path d="M20 6a10.3 10.3 0 0 1 10.5 10.3c0 1.8-.5 3.6-1.3 5.2L20 16.3V6z" fill="#FBBC04" />
          <path d="M9.5 16.3c0 2.5 1.1 5.1 2.7 7.6L20 16.3H9.5z" fill="#4285F4" />
          <path d="M20 34.5s5.6-5.6 8.5-11.2L20 16.3l-7.8 7.6c2.7 4.4 7.8 10.6 7.8 10.6z" fill="#34A853" />
          <circle cx="20" cy="16.2" r="4.3" fill="#fff" />
        </svg>
      );

    case 'osm':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <circle cx="20" cy="20" r="14.5" fill="#7EBC6F" />
          <path d="M12 10l9 20M28 11L11 26M9 17h22" stroke="#fff" strokeWidth="2.4" />
          <circle cx="23" cy="16" r="5" fill="#fff" stroke="#1E293B" strokeWidth="2" />
          <line x1="26.5" y1="19.5" x2="31" y2="24" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'mandoob-map':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#001036" />
          <path d="M20 8c-4.9 0-8.8 3.9-8.8 8.7 0 6.5 8.8 15.3 8.8 15.3s8.8-8.8 8.8-15.3C28.8 11.9 24.9 8 20 8z" fill="#7BFA00" />
          <circle cx="20" cy="16.5" r="3.4" fill="#001036" />
        </svg>
      );

    /* ── POS PROVIDERS ── */
    case 'int-shopify':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <path d="M27.8 11.4l-1.5-.3c-.3-2.5-2.1-4.1-4.3-4.1-.5 0-1 .1-1.5.3-.7-.7-1.6-1-2.5-1-2.2 0-3.9 2-4.3 4.8L10 12.2 7.5 31.4 25.5 34l7-1.6-4.7-21z" fill="#95BF47" />
          <path d="M25.5 34l7-1.6-4.7-21-2.3-.4V34z" fill="#5E8E3E" />
          <text x="17.8" y="25.5" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="900" fill="#fff">
            S
          </text>
        </svg>
      );

    case 'int-woo':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect x="4" y="10" width="32" height="19" rx="5" fill="#7F54B3" />
          <polygon points="18,29 22,29 24,33" fill="#7F54B3" />
          <text x="20" y="23.2" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="10.5" fontWeight="900" fill="#fff">
            Woo
          </text>
        </svg>
      );

    case 'int-foodics':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#4C1D95" />
          <path d="M14 11h13v4.5h-8.2v4h6.8v4.3h-6.8V30H14V11z" fill="#fff" />
          <circle cx="28" cy="27.5" r="2.8" fill="#A78BFA" />
        </svg>
      );

    case 'int-cloudwaitress':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#EF4444" />
          <path d="M12.5 23.5a4.5 4.5 0 0 1 .8-8.9A6.5 6.5 0 0 1 25.8 14a4.2 4.2 0 0 1 1.7 8.1H12.5z" fill="#fff" />
          <rect x="13" y="26" width="14" height="2.4" rx="1.2" fill="#FECACA" />
        </svg>
      );

    case 'int-gloria':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <circle cx="20" cy="20" r="15" fill="#F97316" />
          <path d="M12 24h16a8 8 0 0 0-16 0z" fill="#fff" />
          <rect x="10" y="25.5" width="20" height="2.5" rx="1.2" fill="#fff" />
          <circle cx="20" cy="14" r="2" fill="#fff" />
        </svg>
      );

    case 'int-foodhub':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#DC2626" />
          <path d="M12 19l8-7 8 7v11H12V19z" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M17 30v-7h6v7" fill="#fff" />
        </svg>
      );

    /* ── PAYMENT / VOIP / CRM / SUPPORT ── */
    case 'int-stripe':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#635BFF" />
          <text x="20" y="26.5" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="20" fontWeight="900" fill="#fff">
            S
          </text>
        </svg>
      );

    case 'int-paypal':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <path d="M14 9h9c4 0 6 2 5.3 5.7-.7 3.8-3.4 5.8-7.4 5.8h-3L16 30h-5l3-21z" fill="#003087" />
          <path d="M17.5 14h8c3.2 0 5 1.7 4.4 4.8-.6 3.1-2.8 4.8-6.1 4.8h-2.5l-1.5 7.4h-4.5l2.2-17z" fill="#0079C1" opacity="0.92" />
        </svg>
      );

    case 'int-klarna':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#FFB3C7" />
          <text x="20" y="26.5" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="18" fontWeight="900" fill="#0A0B09">
            K.
          </text>
        </svg>
      );

    case 'int-tap':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#0F172A" />
          <path d="M12 13h16v4.2h-5.8V29h-4.4V17.2H12V13z" fill="#fff" />
        </svg>
      );

    case 'int-benefit':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#D71920" />
          <path d="M12 11h9.5a5 5 0 0 1 1.5 9.8A5.3 5.3 0 0 1 22 30H12V11zm4.2 3.6v4.1h4.6a2.1 2.1 0 0 0 0-4.1h-4.6zm0 7.4v4.4h5.3a2.2 2.2 0 0 0 0-4.4h-5.3z" fill="#fff" />
        </svg>
      );

    case 'int-razorpay':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#072654" />
          <polygon points="22,8 12,24 19,24 17,32 28,16 21,16" fill="#3395FF" />
        </svg>
      );

    case 'int-adyen':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#0ABF53" />
          <text x="20" y="26.5" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="19" fontWeight="900" fill="#fff">
            a
          </text>
        </svg>
      );

    case 'int-hubspot':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <circle cx="23" cy="21" r="6" fill="none" stroke="#FF7A59" strokeWidth="3.2" />
          <circle cx="23" cy="9.5" r="2.6" fill="#FF7A59" />
          <line x1="23" y1="12" x2="23" y2="15" stroke="#FF7A59" strokeWidth="2.6" />
          <circle cx="11" cy="14" r="2.4" fill="#FF7A59" />
          <line x1="13" y1="15.3" x2="17.8" y2="18.2" stroke="#FF7A59" strokeWidth="2.6" />
          <circle cx="13" cy="29.5" r="2.8" fill="#FF7A59" />
          <line x1="15.2" y1="27.5" x2="18.6" y2="24.8" stroke="#FF7A59" strokeWidth="2.6" />
        </svg>
      );

    case 'int-pipedrive':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <circle cx="20" cy="20" r="15.5" fill="#1A1F24" />
          <path d="M16.5 14v15h3.6v-4.2a5 5 0 1 0-3.6-8.4V14h0zm5.5 2.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6z" fill="#fff" />
        </svg>
      );

    case 'int-intercom':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#1F8DED" />
          <line x1="12" y1="13" x2="12" y2="22" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="16" y1="11" x2="16" y2="23" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="20" y1="10" x2="20" y2="23" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="24" y1="11" x2="24" y2="23" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="28" y1="13" x2="28" y2="22" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M12 26.5c4.5 3.6 11.5 3.6 16 0" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'int-zendesk':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect width="40" height="40" rx="8" fill="#03363D" />
          <polygon points="10,12 19,12 10,23" fill="#fff" />
          <path d="M10 28a4.5 4.5 0 0 0 9 0v-3H10v3z" fill="#fff" />
          <path d="M30 12a4.5 4.5 0 0 0-9 0v3h9v-3z" fill="#fff" />
          <polygon points="30,28 21,28 30,17" fill="#fff" />
        </svg>
      );

    case 'int-zoho':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <rect x="6" y="13" width="7" height="14" rx="1.5" fill="#E42527" transform="rotate(-10 9.5 20)" />
          <rect x="13" y="13" width="7" height="14" rx="1.5" fill="#089949" transform="rotate(6 16.5 20)" />
          <rect x="20" y="13" width="7" height="14" rx="1.5" fill="#226DB4" transform="rotate(-6 23.5 20)" />
          <rect x="27" y="13" width="7" height="14" rx="1.5" fill="#F9B21D" transform="rotate(10 30.5 20)" />
        </svg>
      );

    default:
      return null;
  }
}

export function ProviderLogo({
  id,
  name,
  brandColor = '#001036',
  badgeText,
  size = 'md',
}: ProviderLogoProps) {
  const key = id.trim().toLowerCase();
  const svg = renderBrandSvg(key);
  const dim = SIZE_MAP[size];

  if (svg) {
    return (
      <span
        className={`${dim} rounded-lg inline-flex items-center justify-center shrink-0 overflow-hidden`}
        aria-hidden="true"
      >
        {svg}
      </span>
    );
  }

  return (
    <span
      className={`${dim} rounded-lg inline-flex items-center justify-center font-bold text-white shrink-0 ${
        size === 'sm' ? 'text-[8px]' : 'text-[11px]'
      }`}
      style={{ backgroundColor: brandColor }}
      aria-hidden="true"
    >
      {badgeText ?? (name ?? id).slice(0, 2).toUpperCase()}
    </span>
  );
}
