'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Mention from '@tiptap/extension-mention'
import Placeholder from '@tiptap/extension-placeholder'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import { useEffect, useCallback } from 'react'
import { User } from '@/lib/types'
import { getSocket, startEditingTask, stopEditingTask, updateContent, onEditingEvent, offEditingEvent } from '@/lib/socket'

interface RichTextEditorProps {
  content: string
  onChange: (content: string) => void
  placeholder?: string
  taskId?: string
  currentUser?: User
  users?: User[]
  editable?: boolean
  collaborativeEditing?: boolean
}

export default function RichTextEditor({
  content,
  onChange,
  placeholder = 'Start typing...',
  taskId,
  currentUser,
  users = [],
  editable = true,
  collaborativeEditing = false,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Mention.configure({
        HTMLAttributes: {
          class: 'mention',
        },
        suggestion: {
          items: ({ query }) => {
            return users
              .filter((user) =>
                user.name.toLowerCase().startsWith(query.toLowerCase())
              )
              .slice(0, 5)
          },
          render: () => {
            let component: any
            let popup: any

            return {
              onStart: (props: any) => {
                component = document.createElement('div')
                component.className = 'mention-suggestion'

                popup = document.createElement('div')
                popup.className = 'mention-popup'

                props.items.forEach((item: User, index: number) => {
                  const itemElement = document.createElement('div')
                  itemElement.className = 'mention-item'
                  if (index === props.selectedIndex) {
                    itemElement.classList.add('is-selected')
                  }
                  itemElement.textContent = item.name
                  itemElement.onclick = () => {
                    props.selectItem(index)
                  }
                  popup.appendChild(itemElement)
                })

                component.appendChild(popup)
                document.body.appendChild(component)

                const { clientRect } = props
                if (clientRect) {
                  component.style.position = 'absolute'
                  component.style.left = `${clientRect.left}px`
                  component.style.top = `${clientRect.bottom}px`
                }
              },
              onUpdate(props: any) {
                popup.innerHTML = ''
                props.items.forEach((item: User, index: number) => {
                  const itemElement = document.createElement('div')
                  itemElement.className = 'mention-item'
                  if (index === props.selectedIndex) {
                    itemElement.classList.add('is-selected')
                  }
                  itemElement.textContent = item.name
                  itemElement.onclick = () => {
                    props.selectItem(index)
                  }
                  popup.appendChild(itemElement)
                })
              },
              onKeyDown(props: any) {
                if (props.event.key === 'ArrowUp') {
                  props.upHandler()
                  return true
                }
                if (props.event.key === 'ArrowDown') {
                  props.downHandler()
                  return true
                }
                if (props.event.key === 'Enter') {
                  props.enterHandler()
                  return true
                }
                return false
              },
              onExit() {
                if (component && component.parentNode) {
                  component.parentNode.removeChild(component)
                }
              },
            }
          },
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'link',
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: 'image',
        },
      }),
    ],
    content,
    editable,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      onChange(html)

      // Send collaborative editing updates
      if (collaborativeEditing && taskId) {
        updateContent(taskId, html).catch(console.error)
      }
    },
  })

  // Handle collaborative editing
  useEffect(() => {
    if (!collaborativeEditing || !taskId || !editor) return

    const handleContentUpdate = (data: {
      userId: string
      userName: string
      content: string
    }) => {
      if (data.userId !== currentUser?.id) {
        // Update editor content from other users (with conflict resolution)
        const currentContent = editor.getHTML()
        if (currentContent !== data.content) {
          // In a real implementation, you'd use operational transforms or CRDTs
          // For now, we'll just update if the user hasn't made recent changes
          editor.commands.setContent(data.content, false)
        }
      }
    }

    startEditingTask(taskId).catch(console.error)
    onEditingEvent('task:editing:content:update', handleContentUpdate)

    return () => {
      offEditingEvent('task:editing:content:update', handleContentUpdate)
      stopEditingTask(taskId).catch(console.error)
    }
  }, [collaborativeEditing, taskId, editor, currentUser])

  const addMention = useCallback(() => {
    if (!editor) return
    editor.chain().focus().insertContent('@').run()
  }, [editor])

  if (!editor) {
    return null
  }

  return (
    <div className="rich-text-editor">
      {editable && (
        <div className="editor-toolbar">
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={editor.isActive('bold') ? 'is-active' : ''}
          >
            <strong>B</strong>
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={editor.isActive('italic') ? 'is-active' : ''}
          >
            <em>I</em>
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            className={editor.isActive('heading', { level: 1 }) ? 'is-active' : ''}
          >
            H1
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={editor.isActive('heading', { level: 2 }) ? 'is-active' : ''}
          >
            H2
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={editor.isActive('bulletList') ? 'is-active' : ''}
          >
            •
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={editor.isActive('orderedList') ? 'is-active' : ''}
          >
            1.
          </button>
          <button type="button" onClick={addMention}>
            @
          </button>
        </div>
      )}
      <EditorContent editor={editor} className="editor-content" />
      <style jsx>{`
        .rich-text-editor {
          border: 1px solid #ddd;
          border-radius: 4px;
          background: white;
        }
        .editor-toolbar {
          display: flex;
          gap: 4px;
          padding: 8px;
          border-bottom: 1px solid #ddd;
          background: #f5f5f5;
        }
        .editor-toolbar button {
          padding: 4px 8px;
          border: 1px solid #ddd;
          background: white;
          cursor: pointer;
          border-radius: 3px;
        }
        .editor-toolbar button:hover {
          background: #f0f0f0;
        }
        .editor-toolbar button.is-active {
          background: #0066cc;
          color: white;
        }
        .editor-content {
          padding: 12px;
          min-height: 200px;
        }
        .editor-content :global(.ProseMirror) {
          outline: none;
        }
        .editor-content :global(.mention) {
          background: #e3f2fd;
          padding: 2px 4px;
          border-radius: 3px;
          color: #1976d2;
        }
        .mention-suggestion {
          z-index: 1000;
        }
        .mention-popup {
          background: white;
          border: 1px solid #ddd;
          border-radius: 4px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          max-height: 200px;
          overflow-y: auto;
        }
        .mention-item {
          padding: 8px 12px;
          cursor: pointer;
        }
        .mention-item:hover,
        .mention-item.is-selected {
          background: #f0f0f0;
        }
        .editor-content :global(.link) {
          color: #0066cc;
          text-decoration: underline;
        }
        .editor-content :global(.image) {
          max-width: 100%;
          height: auto;
        }
      `}</style>
    </div>
  )
}

