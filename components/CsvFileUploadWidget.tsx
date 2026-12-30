'use client'

import { CSV_ONLY_ACCEPT } from '@/lib/csvImport/accept'
import { Ember } from '@/app/[locale]/_components/Ember'
import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type ReactNode,
  type RefObject,
} from 'react'

interface CsvFileUploadWidgetProps {
  onFile: (file: File) => void
  loading?: boolean
  error?: string
  onRetry?: () => void
  /** File-picker filter. Defaults to CSV text only — pass `IMPORT_ACCEPT`
   *  (`lib/csvImport/accept`) when the caller runs the full `processFile`
   *  pipeline and can therefore handle .ofx / .qif too. Note this only filters
   *  the picker: drag-and-drop hands the file over regardless. */
  accept?: string
  promptText: string
  buttonText: string
  loadingText?: string
  /** Required whenever `onRetry` is set — the retry button lives inside a
   *  `role="alert"` region, so an untranslated fallback here would be read
   *  out on every locale. Kept required so tsc catches a missing one (#1249).
   *  Both callers already pass it; the old `?? 'Retry'` was never reached. */
  retryText: string
  icon?: ReactNode
  hint?: ReactNode
  size?: 'sm' | 'md'
  /** Optional external ref to the file input — pass when the caller needs to
   *  clear `input.value` from outside (e.g. retrying from a sibling preview card). */
  inputRef?: RefObject<HTMLInputElement | null>
}

interface Variant {
  label: string
  prompt: string
  button: string
  buttonStyle?: CSSProperties
  errorWrap: string
  errorStyle?: CSSProperties
  errorRetry: string
}

const VARIANTS: Record<'sm' | 'md', Variant> = {
  sm: {
    label: 'block cursor-pointer rounded-2xl px-6 py-9 text-center transition-colors',
    prompt: 'text-sm mb-3',
    button:
      'inline-flex items-center justify-center h-11 px-5 rounded-xl text-sm font-medium',
    buttonStyle: {
      background: 'var(--btn-primary-bg)',
      color: 'var(--btn-primary-text)',
      letterSpacing: '0.4px',
    },
    errorWrap: 'rounded-xl px-4 py-3 text-sm text-center',
    errorStyle: {
      background: 'var(--surface)',
      border: '1px solid var(--hairline)',
      color: 'var(--debit-text)',
    },
    errorRetry: 'mt-2 underline cursor-pointer text-xs',
  },
  md: {
    // Brand variant only (#1528 F1). The real <input> is sr-only, so the label
    // is what the eye sees; without this a keyboard user tabs onto the dropzone
    // and nothing changes (2.4.7). --ink, not the default focus ring: that ring
    // is accent at 55% and only ~1.5:1 on this ground. The sm (signed-in) variant
    // is deliberately left as it was.
    label:
      'migrate-dropzone block cursor-pointer border-y border-hairline px-6 py-10 md:py-12 text-center text-ink-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
    prompt: 'text-base mb-3',
    button:
      'migrate-upload-button inline-flex items-center justify-center h-11 px-6 rounded-xl text-sm font-medium',
    errorWrap: 'migrate-upload-error flex items-center gap-2 border-b border-hairline py-2 text-sm text-ink',
    errorRetry: 'min-h-11 shrink-0 cursor-pointer text-ink-2 underline',
  },
}

export function CsvFileUploadWidget({
  onFile,
  loading = false,
  error,
  onRetry,
  accept = CSV_ONLY_ACCEPT,
  promptText,
  buttonText,
  loadingText,
  retryText,
  icon,
  hint,
  size = 'sm',
  inputRef: providedRef,
}: CsvFileUploadWidgetProps) {
  const inputId = useId()
  const fallbackRef = useRef<HTMLInputElement>(null)
  const inputRef = providedRef ?? fallbackRef
  const [isDragging, setIsDragging] = useState(false)
  const v = VARIANTS[size]
  const isBrand = size === 'md'

  function pickFile(file: File | undefined | null) {
    if (!file) return
    onFile(file)
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault()
    setIsDragging(false)
    pickFile(e.dataTransfer.files?.[0])
  }

  function handleRetry() {
    if (inputRef.current) inputRef.current.value = ''
    onRetry?.()
  }

  const retry = onRetry && (
    <button
      type="button"
      onClick={handleRetry}
      className={v.errorRetry}
      style={isBrand ? undefined : { color: 'var(--ink-2)' }}
    >
      {retryText}
    </button>
  )

  return (
    <>
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={(e) => {
          if (isBrand && e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return
          setIsDragging(false)
        }}
        onDrop={onDrop}
        className={v.label}
        data-dragging={isBrand && isDragging ? true : undefined}
        style={isBrand ? undefined : {
          background: isDragging ? 'var(--surface-alt)' : 'var(--surface)',
          border: `1px dashed ${isDragging ? 'var(--ink-2)' : 'var(--ink-3)'}`,
          color: 'var(--ink-2)',
        }}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={(e) => pickFile(e.target.files?.[0])}
        />
        {icon}
        <div className={v.prompt}>{promptText}</div>
        <span className={v.button} style={v.buttonStyle}>
          {loading ? (loadingText ?? buttonText) : buttonText}
        </span>
        {hint}
      </label>

      {error && (
        <div role="alert" className={v.errorWrap} style={v.errorStyle}>
          {isBrand ? (
            <>
              <Ember />
              {/* Stacked below sm: side by side the retry link runs off a
                  320px screen, clipped by the page without any scrollbar. */}
              <div className="migrate-upload-error-body min-w-0 flex-1">
                <p className="m-0">{error}</p>
                {retry}
              </div>
            </>
          ) : (
            <>
              <p>{error}</p>
              {retry}
            </>
          )}
        </div>
      )}
    </>
  )
}
