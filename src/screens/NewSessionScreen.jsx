import { useState } from 'react'
import { DIFFICULTY_OPTIONS, TYPE_OPTIONS } from '../data/sampleData.js'
import { supabase } from '../lib/supabase.js'

const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB
const MIN_JD_CHARS = 200
const MAX_JD_CHARS = 15000
const ALLOWED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]

function isAllowedResumeFile(file) {
  const lower = (file.name || '').toLowerCase()
  const extOk = lower.endsWith('.pdf') || lower.endsWith('.docx')
  const mimeOk = !file.type || ALLOWED_TYPES.includes(file.type)
  return extOk && mimeOk
}

function sanitizeFilename(name) {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_')
}

export default function NewSessionScreen({
  sessionConfig,
  onChangeConfig,
  onStartSession,
  onNavigate,
  user,
}) {
  const [role, setRole] = useState(sessionConfig.role || '')
  const [company, setCompany] = useState(sessionConfig.company || '')
  const [jobDescription, setJobDescription] = useState(sessionConfig.jobDescription || '')

  const [selectedFileName, setSelectedFileName] = useState('')
  const [uploadedFilePath, setUploadedFilePath] = useState('')
  const [resumeText, setResumeText] = useState('')

  const [uploading, setUploading] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [saving, setSaving] = useState(false)

  const [uploadError, setUploadError] = useState(null)
  const [extractionWarning, setExtractionWarning] = useState(null)
  const [formError, setFormError] = useState(null)
  const [statusMessage, setStatusMessage] = useState(null)

  const jdLength = jobDescription.trim().length
  const jdValid = jdLength >= MIN_JD_CHARS && jdLength <= MAX_JD_CHARS

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    setUploadError(null)
    setExtractionWarning(null)
    setStatusMessage(null)

    if (!file) return

    if (!user || !supabase) {
      setUploadError('Please sign in first so your resume can be stored privately.')
      e.target.value = ''
      return
    }

    if (!isAllowedResumeFile(file)) {
      setUploadError('Please upload a PDF or DOCX file only.')
      e.target.value = ''
      return
    }

    if (file.size > MAX_FILE_BYTES) {
      setUploadError('This file is larger than 5 MB. Please upload a smaller PDF or DOCX.')
      e.target.value = ''
      return
    }

    const safeName = sanitizeFilename(file.name)
    const filePath = `${user.id}/${Date.now()}-${safeName}`

    setSelectedFileName(file.name)
    setUploading(true)

    const { error: storageError } = await supabase.storage
      .from('resumes')
      .upload(filePath, file, {
        contentType:
          file.type ||
          (safeName.toLowerCase().endsWith('.pdf')
            ? 'application/pdf'
            : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'),
        upsert: false,
      })

    setUploading(false)

    if (storageError) {
      setUploadError(`Could not upload your file: ${storageError.message}`)
      setUploadedFilePath('')
      return
    }

    setUploadedFilePath(filePath)
    setStatusMessage('Resume uploaded privately. Reading text...')
    setExtracting(true)

    const { data, error: fnError } = await supabase.functions.invoke('extract-resume-text', {
      body: { filePath },
    })

    setExtracting(false)

    if (fnError) {
      setStatusMessage(null)
      setExtractionWarning(
        `Your file was uploaded, but we could not read its text automatically (${fnError.message}). Please paste your resume text below.`,
      )
      return
    }

    const extracted = typeof data?.text === 'string' ? data.text : ''
    setResumeText(extracted)

    if (data?.lowText || data?.warning) {
      setStatusMessage(null)
      setExtractionWarning(
        data.warning ||
          'Very little text was found in this file. Please paste your resume text below.',
      )
    } else {
      setStatusMessage('Text extracted! Feel free to review and edit it below.')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError(null)

    if (!user || !supabase) {
      setFormError('Please sign in first to save your session.')
      return
    }

    const cleanRole = role.trim()
    const cleanCompany = company.trim()
    const cleanJd = jobDescription.trim()

    if (!cleanRole) {
      setFormError('Please enter the role you are practicing for.')
      return
    }

    if (cleanJd.length < MIN_JD_CHARS) {
      setFormError(
        `Job description must be at least ${MIN_JD_CHARS} characters (currently ${cleanJd.length}).`,
      )
      return
    }

    if (cleanJd.length > MAX_JD_CHARS) {
      setFormError(
        `Job description must be ${MAX_JD_CHARS.toLocaleString()} characters or fewer (currently ${cleanJd.length.toLocaleString()}).`,
      )
      return
    }

    setSaving(true)

    let resumeId = null
    const cleanResumeText = resumeText.trim()

    if (uploadedFilePath || cleanResumeText) {
      const { data: resumeRow, error: resumeInsertError } = await supabase
        .from('resumes')
        .insert({
          user_id: user.id,
          file_path: uploadedFilePath || `${user.id}/pasted-resume.txt`,
          extracted_text: cleanResumeText || null,
        })
        .select('id')
        .single()

      if (resumeInsertError) {
        setSaving(false)
        setFormError(`Could not save your resume: ${resumeInsertError.message}`)
        return
      }
      resumeId = resumeRow?.id ?? null
    }

    const { data: sessionRow, error: sessionInsertError } = await supabase
      .from('sessions')
      .insert({
        user_id: user.id,
        resume_id: resumeId,
        role: cleanRole,
        company: cleanCompany || null,
        job_description: cleanJd,
        status: 'in_progress',
      })
      .select('id')
      .single()

    setSaving(false)

    if (sessionInsertError) {
      setFormError(`Could not save your session: ${sessionInsertError.message}`)
      return
    }

    const updatedConfig = {
      ...sessionConfig,
      sessionId: sessionRow?.id ?? null,
      resumeId,
      role: cleanRole,
      company: cleanCompany,
      jobDescription: cleanJd,
    }
    onChangeConfig(updatedConfig)
    onStartSession(updatedConfig)
  }

  const busy = uploading || extracting || saving

  return (
    <div>
      <header className="page-header">
        <span className="page-eyebrow">New practice round</span>
        <h1>New session</h1>
        <p>Upload your resume (optional), add the job details, and save your session privately.</p>
      </header>

      {!user && (
        <div className="notice notice-warning">
          <div className="space-between">
            <span>
              <strong>Sign in required:</strong> Sign in to upload a private resume and save this
              session to your account.
            </span>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('sign-in')}
            >
              Go to Sign in
            </button>
          </div>
        </div>
      )}

      <form className="card" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="resume-file">Resume (PDF or DOCX, max 5 MB)</label>
          <div className="file-drop">
            <input
              id="resume-file"
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="file-input"
              onChange={handleFileChange}
              disabled={!user || busy}
            />
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {uploading
                ? 'Uploading privately to your folder...'
                : extracting
                  ? 'Reading text from your resume...'
                  : selectedFileName
                    ? `Selected: ${selectedFileName}`
                    : 'Stored in a private folder only your account can access.'}
            </div>
          </div>
        </div>

        {uploadError && <div className="notice notice-error">{uploadError}</div>}
        {extractionWarning && <div className="notice notice-warning">{extractionWarning}</div>}
        {statusMessage && <div className="notice notice-success">{statusMessage}</div>}

        <div className="field">
          <label htmlFor="resume-text">Resume text (review, edit, or paste)</label>
          <textarea
            id="resume-text"
            className="textarea"
            style={{
              minHeight: '280px',
              lineHeight: 1.65,
              fontSize: '0.94rem',
              whiteSpace: 'pre-wrap',
            }}
            placeholder="Your extracted resume text will appear here with line breaks and bullet points preserved. You can edit it or paste your resume directly."
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            disabled={busy}
          />
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="role-input">Role *</label>
            <input
              id="role-input"
              type="text"
              className="input"
              placeholder="e.g. Product Manager"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              disabled={busy}
            />
          </div>

          <div className="field">
            <label htmlFor="company-input">Company (optional)</label>
            <input
              id="company-input"
              type="text"
              className="input"
              placeholder="e.g. Acme Corp"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              disabled={busy}
            />
          </div>
        </div>

        <div className="field">
          <div className="space-between" style={{ marginBottom: '0.35rem' }}>
            <label htmlFor="job-description" style={{ marginBottom: 0 }}>
              Job description * (200 to 15,000 characters)
            </label>
            <span className={`char-counter ${jdValid ? 'valid' : 'invalid'}`}>
              {jdLength.toLocaleString()} / {MAX_JD_CHARS.toLocaleString()}
            </span>
          </div>
          <textarea
            id="job-description"
            className="textarea"
            style={{ minHeight: '170px' }}
            placeholder="Paste the job posting description here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            disabled={busy}
          />
        </div>

        <div className="field">
          <span className="field-label">Interview type</span>
          <div className="stack-sm">
            {TYPE_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`choice-card ${sessionConfig.type === option.id ? 'selected' : ''}`}
                onClick={() => onChangeConfig({ ...sessionConfig, type: option.id })}
              >
                <div style={{ fontWeight: 700, color: 'var(--text)' }}>{option.label}</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  {option.description}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <span className="field-label">Comfort level</span>
          <div className="row-wrap">
            {DIFFICULTY_OPTIONS.map((level) => (
              <button
                key={level}
                type="button"
                className={`pill-btn ${sessionConfig.difficulty === level ? 'selected' : ''}`}
                onClick={() => onChangeConfig({ ...sessionConfig, difficulty: level })}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {formError && <div className="notice notice-error">{formError}</div>}

        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={!user || busy}
        >
          {saving ? 'Saving session...' : 'Save session & start practice'}
        </button>
      </form>
    </div>
  )
}
