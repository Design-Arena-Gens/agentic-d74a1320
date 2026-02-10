'use client'

import { useState, useEffect } from 'react'
import styles from './page.module.css'

interface Note {
  id: string
  title: string
  content: string
  tags: string[]
  createdAt: number
  updatedAt: number
}

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')
  const [newTags, setNewTags] = useState('')

  useEffect(() => {
    const savedNotes = localStorage.getItem('notes')
    if (savedNotes) {
      setNotes(JSON.parse(savedNotes))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('notes', JSON.stringify(notes))
  }, [notes])

  const allTags = Array.from(new Set(notes.flatMap(note => note.tags))).sort()

  const filteredNotes = notes.filter(note => {
    const matchesSearch = searchQuery === '' ||
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesTags = selectedTags.length === 0 ||
      selectedTags.every(tag => note.tags.includes(tag))

    return matchesSearch && matchesTags
  }).sort((a, b) => b.updatedAt - a.updatedAt)

  const createNote = () => {
    if (!newTitle.trim()) return

    const tags = newTags.split(',').map(t => t.trim()).filter(t => t)
    const note: Note = {
      id: Date.now().toString(),
      title: newTitle.trim(),
      content: newContent.trim(),
      tags,
      createdAt: Date.now(),
      updatedAt: Date.now()
    }

    setNotes([note, ...notes])
    setNewTitle('')
    setNewContent('')
    setNewTags('')
    setIsCreating(false)
  }

  const updateNote = () => {
    if (!editingNote || !newTitle.trim()) return

    const tags = newTags.split(',').map(t => t.trim()).filter(t => t)
    const updatedNotes = notes.map(note =>
      note.id === editingNote.id
        ? { ...note, title: newTitle.trim(), content: newContent.trim(), tags, updatedAt: Date.now() }
        : note
    )

    setNotes(updatedNotes)
    setEditingNote(null)
    setNewTitle('')
    setNewContent('')
    setNewTags('')
  }

  const deleteNote = (id: string) => {
    setNotes(notes.filter(note => note.id !== id))
  }

  const startEdit = (note: Note) => {
    setEditingNote(note)
    setNewTitle(note.title)
    setNewContent(note.content)
    setNewTags(note.tags.join(', '))
    setIsCreating(false)
  }

  const cancelEdit = () => {
    setEditingNote(null)
    setIsCreating(false)
    setNewTitle('')
    setNewContent('')
    setNewTags('')
  }

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    )
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Notes</h1>
        <button
          className={styles.addButton}
          onClick={() => {
            setIsCreating(true)
            setEditingNote(null)
            setNewTitle('')
            setNewContent('')
            setNewTags('')
          }}
        >
          +
        </button>
      </header>

      <div className={styles.searchBar}>
        <input
          type="text"
          placeholder="Search notes..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      {allTags.length > 0 && (
        <div className={styles.tagsFilter}>
          {allTags.map(tag => (
            <button
              key={tag}
              className={`${styles.tag} ${selectedTags.includes(tag) ? styles.tagSelected : ''}`}
              onClick={() => toggleTag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {(isCreating || editingNote) && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <h2>{editingNote ? 'Edit Note' : 'New Note'}</h2>
            <input
              type="text"
              placeholder="Title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className={styles.input}
              autoFocus
            />
            <textarea
              placeholder="Content"
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className={styles.textarea}
              rows={8}
            />
            <input
              type="text"
              placeholder="Tags (comma separated)"
              value={newTags}
              onChange={(e) => setNewTags(e.target.value)}
              className={styles.input}
            />
            <div className={styles.modalButtons}>
              <button onClick={cancelEdit} className={styles.cancelButton}>
                Cancel
              </button>
              <button
                onClick={editingNote ? updateNote : createNote}
                className={styles.saveButton}
              >
                {editingNote ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={styles.notesList}>
        {filteredNotes.length === 0 ? (
          <div className={styles.emptyState}>
            {notes.length === 0 ? (
              <p>No notes yet. Tap + to create one!</p>
            ) : (
              <p>No notes match your search</p>
            )}
          </div>
        ) : (
          filteredNotes.map(note => (
            <div key={note.id} className={styles.noteCard}>
              <div className={styles.noteHeader}>
                <h3 className={styles.noteTitle}>{note.title}</h3>
                <div className={styles.noteActions}>
                  <button
                    onClick={() => startEdit(note)}
                    className={styles.editButton}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteNote(note.id)}
                    className={styles.deleteButton}
                  >
                    Delete
                  </button>
                </div>
              </div>
              {note.content && (
                <p className={styles.noteContent}>{note.content}</p>
              )}
              {note.tags.length > 0 && (
                <div className={styles.noteTags}>
                  {note.tags.map(tag => (
                    <span key={tag} className={styles.noteTag}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <div className={styles.noteDate}>
                {new Date(note.updatedAt).toLocaleDateString()} {new Date(note.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
