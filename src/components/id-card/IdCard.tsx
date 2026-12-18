// src/components/id-card/IdCard.tsx
import React from 'react';
import { QrCode, User } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  getServiceCenterCardLabel,
  getServiceTypeFromTechnicianId,
} from '@/constants/service-center';
import styles from './IdCard.module.css';

/**
 * Desain tunggal ID card teknisi, dipakai kartu digital (layar) dan kartu cetak CR80.
 *
 * Seluruh ukuran memakai `em` pada kanvas 32em x 50.75em (rasio CR80 53.98 : 85.6),
 * jadi pemanggil cukup mengatur `font-size` pembungkus:
 * - layar: 10px  -> 320 x 507.5px
 * - cetak: calc(53.98mm / 32) -> tepat 53.98 x 85.6mm
 */

export interface IdCardData {
  technician_id: string;
  technician_name: string;
  branch: string;
  /** Lingkup layanan (DSC/ASC/SL) untuk band kartu; kosong = DSC */
  service_type?: string | null;
  photo_url: string | null;
}

interface FaceProps {
  technician: IdCardData;
  /** 'print' menghilangkan sudut membulat & bayangan (dipotong printer kartu) */
  variant?: 'screen' | 'print';
}

const cardClass = (side: string, variant: FaceProps['variant']) =>
  [styles.card, side, variant === 'print' ? styles.print : ''].join(' ');

/** Band lingkup layanan; data tanpa kolom service_type memakai prefiks ID teknisi */
const ServiceBand: React.FC<{ technician: IdCardData }> = ({ technician }) => (
  <div className={styles.band}>
    {getServiceCenterCardLabel(
      technician.branch,
      technician.service_type || getServiceTypeFromTechnicianId(technician.technician_id)
    )}
  </div>
);

/** Baris ID teknisi | Cabang, sama di kedua sisi */
const IdentityMeta: React.FC<{ technician: IdCardData }> = ({ technician }) => (
  <dl className={styles.meta}>
    <div>
      <dt>ID teknisi</dt>
      <dd>{technician.technician_id}</dd>
    </div>
    <div>
      <dt>Cabang</dt>
      <dd>{technician.branch}</dd>
    </div>
  </dl>
);

/** Ikon MODENA hello (aset klien "Group 1.svg"): balon chat putih berisi "M" tersenyum */
const HelloIcon: React.FC = () => (
  <svg viewBox="0 0 290 318" width="0.73em" height="0.8em" fill="none" aria-hidden="true">
    <path
      fill="currentColor"
      d="M199.065 0C108.13 0 99.1524 1.21555e-06 49.6734 0C0.194336 -1.21555e-06 0.194336 28.4851 0.194336 82.3706C0.194336 136.256 0.194336 181.162 0.194336 181.162C0.194336 264.698 -5.86426 276.89 49.6734 276.89H230.991L258.137 304.808C290 337.372 290 304.808 290 259.773V200.69C290 152.266 290 174.014 290 152.211C290 152.211 290 164.741 290 82.3706C290 -7.62541e-06 290 0 199.065 0Z"
    />
    <path
      d="M64 147C127.617 60 64 147 127.617 60L130.769 103.5L133.921 147L174.04 102.213L209 60C209 102.213 209 116.627 209 116.627C209 116.627 209 114.053 209 147"
      stroke="#0A0A0A"
      strokeWidth="28"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M59 201C59 201 76.7946 230 136.266 230C136.266 230 180.284 230 214 201"
      stroke="#0A0A0A"
      strokeWidth="24"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const IdCardFront: React.FC<FaceProps> = ({
  technician,
  variant = 'screen',
}) => (
  <div className={cardClass(styles.front, variant)}>
    <img src="/modena-logo-official.png" alt="MODENA" className={styles.logo} />

    <div className={styles.photo}>
      {technician.photo_url ? (
        <img src={technician.photo_url} alt={technician.technician_name} />
      ) : (
        <span className={styles.noPhoto}>
          <User size="3.2em" strokeWidth={1.5} />
        </span>
      )}
    </div>

    <div className={styles.nameArea}>
      <div className={styles.name}>{technician.technician_name}</div>
    </div>

    <IdentityMeta technician={technician} />

    <ServiceBand technician={technician} />
  </div>
);

export const IdCardBack: React.FC<
  FaceProps & {
    /** URL verifikasi yang dikodekan ke QR; tanpa URL tampil ikon pengganti */
    verifyUrl?: string;
  }
> = ({ technician, verifyUrl, variant = 'screen' }) => (
  <div className={cardClass(styles.back, variant)}>
    <img src="/modena-logo-white.png" alt="MODENA" className={styles.logo} />

    <div className={styles.qr}>
      {verifyUrl ? (
        <QRCodeSVG value={verifyUrl} level="M" style={{ width: '100%', height: '100%' }} />
      ) : (
        <QrCode size="100%" strokeWidth={1} color="#171717" />
      )}
    </div>

    <IdentityMeta technician={technician} />

    <div className={styles.fine}>
      <p>
        Milik PT MODENA Indonesia. Bila ditemukan, kembalikan ke cabang MODENA terdekat.
      </p>
      <p className={styles.callCenter} aria-label="Call center MODENA hello 1500715">
        <span className={styles.hello}>
          <HelloIcon />
          hello
        </span>
        <strong>1500715</strong>
      </p>
    </div>

    <ServiceBand technician={technician} />
  </div>
);
