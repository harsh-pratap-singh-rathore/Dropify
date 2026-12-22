import React, { useState, useEffect } from 'react';
import { X, Copy, Check, ShieldCheck } from 'lucide-react';

export default function ChecksumModal({ isOpen, onClose }) {
  const [copiedKey, setCopiedKey] = useState(null);
  const [latestHashes, setLatestHashes] = useState({
    androidVersion: '3.6.0',
    androidFile: 'dropify-v3.6.0.apk',
    androidSize: '20.5 MB (21,517,042 bytes)',
    androidSha256: '4CF1D652FD0323E28D32ADC744FBE285AC667C5C3BC00C09E00F5027F4C12A6F',
    winVersion: '3.0.0-beta.1',
    winSetupFile: 'Dropify Setup 3.0.0-beta.1.exe',
    winSetupSize: '405.1 MB (424,793,263 bytes)',
    winSetupSha256: 'C4E8C80A2A49D14C519C67569FAB6E8DA0D5D62563D57DD34A6B3F927E928D5D',
    winPortableFile: 'Dropify-Portable-3.0.0-beta.1.exe',
    winPortableSize: '266.9 MB (279,903,341 bytes)',
    winPortableSha256: '1DC562905D343B54503D726E852AD1EE12D2CE2BEB35AD40FBBF053CB3969EFE'
  });

  useEffect(() => {
    if (!isOpen) return;
    fetch('/releases.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !data.platforms) return;
        const a = data.platforms.android;
        const w = data.platforms.windows;
        setLatestHashes((prev) => ({
          androidVersion: a?.version || prev.androidVersion,
          androidFile: a?.filename || prev.androidFile,
          androidSize: a?.sizeFormatted || prev.androidSize,
          androidSha256: (a?.sha256 || prev.androidSha256).toUpperCase(),
          winVersion: w?.version || prev.winVersion,
          winSetupFile: w?.installer?.filename || prev.winSetupFile,
          winSetupSize: w?.installer?.sizeFormatted || prev.winSetupSize,
          winSetupSha256: (w?.installer?.sha256 || prev.winSetupSha256).toUpperCase(),
          winPortableFile: w?.portable?.filename || prev.winPortableFile,
          winPortableSize: w?.portable?.sizeFormatted || prev.winPortableSize,
          winPortableSha256: (w?.portable?.sha256 || prev.winPortableSha256).toUpperCase()
        }));
      })
      .catch(() => {});
  }, [isOpen]);

  if (!isOpen) return null;

  const artifacts = [
    {
      platform: `Android APK v${latestHashes.androidVersion} (Latest Stable Release)`,
      file: `${latestHashes.androidFile} / app-release.apk`,
      size: latestHashes.androidSize,
      sha256: latestHashes.androidSha256
    },
    {
      platform: `Windows Setup v${latestHashes.winVersion} (NSIS Installer)`,
      file: latestHashes.winSetupFile,
      size: latestHashes.winSetupSize,
      sha256: latestHashes.winSetupSha256
    },
    {
      platform: `Windows Portable v${latestHashes.winVersion} (Standalone)`,
      file: latestHashes.winPortableFile,
      size: latestHashes.winPortableSize,
      sha256: latestHashes.winPortableSha256
    },
    {
      platform: 'Android APK v2.0.3.1 (Archive)',
      file: 'dropify-v2.0.3.1.apk',
      size: '20.2 MB',
      sha256: 'D0A2C4BE8E8040B578EC18489E0FFBA4B38D069CF94D520D4249AB1E10EE7720'
    },
    {
      platform: 'Android APK v2.0.2 (Archive)',
      file: 'dropify-v2.0.2.apk',
      size: '20.1 MB',
      sha256: 'D754E587F695E4C6DB10BF5CF0D8730C2433FBFED71B193D13DEDE3C662FF789'
    },
    {
      platform: 'Android APK v1.0.0 (Baseline)',
      file: 'dropify-v1.0.0.apk',
      size: '18.9 MB',
      sha256: '6A14F791F86480D69AFF15D2CF391E4A6B110070CFB3CB13EE0FBBB864AE58E2'
    }
  ];

  const handleCopy = (hash, key) => {
    navigator.clipboard.writeText(hash).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2500);
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card liquid-glass with-refraction" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="liquid-btn-droplet modal-close-btn"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <ShieldCheck size={26} color="#10B981" />
          <h3 className="modal-title font-editorial" style={{ margin: 0 }}>
            Cryptographic Checksums
          </h3>
        </div>

        <p className="modal-subtitle">
          Verify the integrity of any Dropify release binary against the live SHA-256 checksums published in our release manifest.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {artifacts.map((a, idx) => (
            <div key={idx} className="modal-artifact-box checksum-artifact-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ fontWeight: 800, fontSize: '0.94rem' }}>{a.platform}</span>
                <span style={{ fontSize: '0.76rem', color: 'var(--color-text-secondary)', fontFamily: 'var(--font-mono)' }}>
                  {a.size}
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 8, fontFamily: 'var(--font-mono)' }}>
                {a.file}
              </div>
              <div className="modal-hash-container checksum-hash-box">
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0, flex: 1 }}>
                  {a.sha256}
                </span>
                <button
                  type="button"
                  className="copy-hash-btn"
                  onClick={() => handleCopy(a.sha256, idx)}
                  title="Copy SHA-256 Hash"
                >
                  {copiedKey === idx ? (
                    <>
                      <Check size={12} color="#10B981" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <button
            type="button"
            className="lg-btn lg-btn-sm lg-btn-glass"
            onClick={onClose}
            style={{ width: '100%' }}
          >
            Close Verification Window
          </button>
        </div>
      </div>
    </div>
  );
}
