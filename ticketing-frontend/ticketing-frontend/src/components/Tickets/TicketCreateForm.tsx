import { useState } from 'react'
import { createTicket } from '../../services/api/ticketService'
import { TICKET_PRIORITY, PRIORITY_LABELS, PRIORITY_EMOJI } from '../../constants/ticketConstants'

interface Props {
  onSuccess: () => void
  onCancel: () => void
}

export default function TicketCreateForm({ onSuccess, onCancel }: Props) {
  const [form, setForm] = useState({
    name: 'IT23844056 DE SILVA N R A',
    email: 'it23844056@my.sliit.lk',
    registrationNumber: '',
    faculty: '',
    contactNumber: '',
    requestType: '',
    department: 'Student Services',
    subject: '',
    campus: 'Malabe Campus',
    message: '',
    userId: 1,
  })
  const [images, setImages] = useState<File[]>([])
  const [imageError, setImageError] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const faculties = ['Select', 'Faculty of Computing', 'Faculty of Engineering', 'Faculty of Business']
  const departments = ['Student Services', 'Alumni Users', 'Alumni Service Request Form', 'IT Support', 'Finance']
  const requestTypes = ['I want to', 'Report an Issue', 'General Inquiry', 'Other']
  const campuses = ['Malabe Campus', 'Colombo Campus', 'Kandy Campus']

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 3) {
      setImageError('Maximum 3 images allowed. Please select up to 3 files.')
      e.target.value = ''
      setImages([])
      return
    }
    setImageError('')
    setImages(files)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!form.name || !form.email || !form.registrationNumber || !form.faculty || !form.contactNumber || !form.requestType || !form.department || !form.subject || !form.campus || !form.message) {
      setError('Please fill in all required fields.')
      return
    }
    setLoading(true)
    try {
      await createTicket({ 
        resourceId: parseInt(form.registrationNumber) || 0,
        category: form.department,
        description: form.message,
        priority: TICKET_PRIORITY.MEDIUM,
        contactDetails: form.contactNumber + ' (Email: ' + form.email + ')',
        userId: 1,
      }, images)
      onSuccess()
    } catch {
      setError('Failed to create ticket. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="animate-fade-in">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name Field */}
        <div>
          <label className="label">Name *</label>
          <input
            type="text"
            className="input"
            placeholder="Enter your full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>

        {/* Email Field */}
        <div>
          <label className="label">Email *</label>
          <input
            type="email"
            className="input"
            placeholder="Enter your email address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </div>

        {/* Registration Number Field */}
        <div>
          <label className="label">Registration Number *</label>
          <input
            type="text"
            className="input"
            placeholder="Enter your registration/ID number"
            value={form.registrationNumber}
            onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
            required
          />
        </div>

        {/* Faculty / School Dropdown */}
        <div>
          <label className="label">Faculty / School *</label>
          <div className="relative">
            <select
              className="select"
              value={form.faculty}
              onChange={(e) => setForm({ ...form, faculty: e.target.value })}
              required
            >
              <option value="">Please select your faculty</option>
              {faculties.map((fac) => (
                <option key={fac} value={fac}>
                  {fac}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">
              <i className="fa-solid fa-chevron-down text-xs" />
            </div>
          </div>
        </div>

        {/* Contact Number Field */}
        <div>
          <label className="label">Contact Number *</label>
          <input
            type="tel"
            className="input"
            placeholder="Enter your mobile telephone number"
            value={form.contactNumber}
            onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
            required
          />
        </div>

        {/* Request Type Dropdown */}
        <div>
          <label className="label">Request / Inquiry Type *</label>
          <div className="relative">
            <select
              className="select"
              value={form.requestType}
              onChange={(e) => setForm({ ...form, requestType: e.target.value })}
              required
            >
              <option value="">Please select the most suitable option</option>
              {requestTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">
              <i className="fa-solid fa-chevron-down text-xs" />
            </div>
          </div>
        </div>

        {/* Department Dropdown */}
        <div>
          <label className="label">Department *</label>
          <div className="relative">
            <select
              className="select"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              required
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">
              <i className="fa-solid fa-chevron-down text-xs" />
            </div>
          </div>
        </div>

        {/* Subject Field */}
        <div>
          <label className="label">Subject *</label>
          <input
            type="text"
            className="input"
            placeholder="Enter the subject of your inquiry"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            required
          />
        </div>

        {/* Campus / Center Dropdown */}
        <div>
          <label className="label">Campus / Center *</label>
          <div className="relative">
            <select
              className="select"
              value={form.campus}
              onChange={(e) => setForm({ ...form, campus: e.target.value })}
              required
            >
              <option value="">Please select your campus or center</option>
              {campuses.map((camp) => (
                <option key={camp} value={camp}>
                  {camp}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">
              <i className="fa-solid fa-chevron-down text-xs" />
            </div>
          </div>
        </div>

        {/* Message Textarea */}
        <div>
          <label className="label">Message *</label>
          <textarea
            className="textarea"
            rows={5}
            placeholder="Please provide details about your inquiry or issue…"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="label">
            Add attachment
            <span className="normal-case font-semibold tracking-normal" style={{ color: 'var(--muted)' }}>
              (optional)
            </span>
          </label>
          <label
            className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-8 cursor-pointer transition-colors"
            style={{ borderColor: 'var(--border)' }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.borderColor = 'color-mix(in srgb, var(--accent) 60%, transparent)')
            }
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
          >
            <div
              className="h-12 w-12 rounded-2xl flex items-center justify-center"
              style={{ background: 'color-mix(in srgb, var(--accent) 12%, transparent)' }}
            >
              <i className="fa-solid fa-cloud-arrow-up text-lg" style={{ color: 'var(--accent)' }} />
            </div>
            <div className="text-center">
              <div className="text-sm font-black" style={{ color: 'var(--text)' }}>
                Click to upload
              </div>
              <div className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                PNG, JPG, WEBP — up to 3 files
              </div>
            </div>
            <input
              type="file"
              multiple
              accept="image/*"
              className="sr-only"
              onChange={handleImageChange}
            />
          </label>

          {images.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {images.map((f, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold"
                  style={{ background: 'color-mix(in srgb, var(--accent) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--accent) 25%, transparent)', color: 'var(--accent)' }}
                >
                  <i className="fa-solid fa-image" />
                  {f.name}
                </div>
              ))}
            </div>
          )}

          {imageError && (
            <div className="mt-2 flex items-center gap-2 text-sm" style={{ color: '#f87171' }}>
              <i className="fa-solid fa-triangle-exclamation" />
              {imageError}
            </div>
          )}
        </div>

        {error && (
          <div
            className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}
          >
            <i className="fa-solid fa-circle-exclamation" />
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn btn-primary flex-1" disabled={loading}>
            {loading ? (
              <>
                <i className="fa-solid fa-spinner fa-spin" /> Submitting…
              </>
            ) : (
              <>
                <i className="fa-solid fa-ticket" /> Submit Ticket
              </>
            )}
          </button>
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
