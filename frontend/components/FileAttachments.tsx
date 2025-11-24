'use client'

import { useState } from 'react'
import { TaskAttachment, User } from '@/lib/types'
import Lightbox from 'yet-another-react-lightbox'
import 'yet-another-react-lightbox/styles.css'

interface FileAttachmentsProps {
  attachments: TaskAttachment[]
  currentUser?: User
  onDelete: (attachmentId: string) => Promise<void>
  onUpload?: (file: File) => Promise<void>
  taskId?: string
}

export default function FileAttachments({
  attachments,
  currentUser,
  onDelete,
  onUpload,
  taskId,
}: FileAttachmentsProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [uploading, setUploading] = useState(false)

  const imageAttachments = attachments.filter((att) =>
    att.mimeType.startsWith('image/')
  )

  const handleImageClick = (index: number) => {
    setSelectedIndex(index)
    setLightboxOpen(true)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !onUpload) return

    setUploading(true)
    try {
      await onUpload(file)
      e.target.value = '' // Reset input
    } catch (error) {
      console.error('Failed to upload file:', error)
    } finally {
      setUploading(false)
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const getFileIcon = (mimeType: string): string => {
    if (mimeType.startsWith('image/')) return '🖼️'
    if (mimeType.startsWith('video/')) return '🎥'
    if (mimeType.startsWith('audio/')) return '🎵'
    if (mimeType.includes('pdf')) return '📄'
    if (mimeType.includes('word')) return '📝'
    if (mimeType.includes('excel') || mimeType.includes('spreadsheet'))
      return '📊'
    return '📎'
  }

  const canDelete = (attachment: TaskAttachment) =>
    currentUser?.id === attachment.userId

  return (
    <div className="file-attachments">
      <div className="attachments-header">
        <h3>Attachments ({attachments.length})</h3>
        {onUpload && (
          <label className="upload-button">
            {uploading ? 'Uploading...' : '+ Upload File'}
            <input
              type="file"
              onChange={handleFileUpload}
              disabled={uploading}
              style={{ display: 'none' }}
            />
          </label>
        )}
      </div>

      {attachments.length === 0 ? (
        <div className="empty-state">No attachments</div>
      ) : (
        <div className="attachments-grid">
          {attachments.map((attachment, index) => (
            <div key={attachment.id} className="attachment-item">
              {attachment.mimeType.startsWith('image/') ? (
                <div
                  className="attachment-image"
                  onClick={() =>
                    handleImageClick(
                      imageAttachments.findIndex((a) => a.id === attachment.id)
                    )
                  }
                >
                  <img
                    src={attachment.thumbnailUrl || attachment.url}
                    alt={attachment.originalFilename}
                    loading="lazy"
                  />
                  <div className="attachment-overlay">
                    <span className="attachment-name">
                      {attachment.originalFilename}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="attachment-file">
                  <div className="file-icon">{getFileIcon(attachment.mimeType)}</div>
                  <div className="file-info">
                    <div className="file-name">{attachment.originalFilename}</div>
                    <div className="file-size">{formatFileSize(attachment.size)}</div>
                  </div>
                  <a
                    href={attachment.url}
                    download={attachment.originalFilename}
                    className="download-link"
                  >
                    ⬇️
                  </a>
                </div>
              )}
              {canDelete(attachment) && (
                <button
                  type="button"
                  onClick={() => onDelete(attachment.id)}
                  className="delete-button"
                  title="Delete attachment"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {imageAttachments.length > 0 && (
        <Lightbox
          open={lightboxOpen}
          close={() => setLightboxOpen(false)}
          index={selectedIndex}
          slides={imageAttachments.map((att) => ({
            src: att.url,
            alt: att.originalFilename,
          }))}
        />
      )}

      <style jsx>{`
        .file-attachments {
          padding: 16px;
        }
        .attachments-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }
        .attachments-header h3 {
          margin: 0;
          color: #333;
        }
        .upload-button {
          padding: 6px 12px;
          background: #0066cc;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
        }
        .upload-button:hover {
          background: #0052a3;
        }
        .upload-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .empty-state {
          color: #666;
          text-align: center;
          padding: 32px;
        }
        .attachments-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          gap: 12px;
        }
        .attachment-item {
          position: relative;
          border: 1px solid #ddd;
          border-radius: 8px;
          overflow: hidden;
          background: white;
        }
        .attachment-image {
          position: relative;
          width: 100%;
          padding-top: 100%;
          cursor: pointer;
          overflow: hidden;
        }
        .attachment-image img {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .attachment-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(to top, rgba(0, 0, 0, 0.7), transparent);
          padding: 8px;
          color: white;
          font-size: 12px;
          opacity: 0;
          transition: opacity 0.2s;
        }
        .attachment-image:hover .attachment-overlay {
          opacity: 1;
        }
        .attachment-name {
          display: block;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .attachment-file {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px;
        }
        .file-icon {
          font-size: 24px;
        }
        .file-info {
          flex: 1;
          min-width: 0;
        }
        .file-name {
          font-size: 14px;
          color: #333;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .file-size {
          font-size: 12px;
          color: #666;
        }
        .download-link {
          color: #0066cc;
          text-decoration: none;
          font-size: 18px;
        }
        .download-link:hover {
          color: #0052a3;
        }
        .delete-button {
          position: absolute;
          top: 4px;
          right: 4px;
          width: 24px;
          height: 24px;
          border: none;
          background: rgba(0, 0, 0, 0.6);
          color: white;
          border-radius: 50%;
          cursor: pointer;
          font-size: 18px;
          line-height: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.2s;
        }
        .attachment-item:hover .delete-button {
          opacity: 1;
        }
        .delete-button:hover {
          background: rgba(211, 47, 47, 0.8);
        }
      `}</style>
    </div>
  )
}

