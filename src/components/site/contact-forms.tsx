'use client'

import type { FormEvent } from 'react'
import { T } from './bilingual'
import { useLang } from './lang'

type FormCopy = {
  name: string
  email: string
  type: string
  options: string[]
  optionsEn: string[]
  message: string
  submit: string
  tip: string
}

type ServiceFormCopy = FormCopy & { title: string; sub: string }

function openMailto({
  lang,
  name,
  email,
  topicZh,
  topicEn,
  message,
  prefixZh,
  prefixEn,
}: {
  lang: 'zh' | 'en'
  name: string
  email: string
  topicZh: string
  topicEn: string
  message: string
  prefixZh: string
  prefixEn: string
}) {
  const topic = lang === 'en' ? topicEn : topicZh
  const prefix = lang === 'en' ? prefixEn : prefixZh
  const subject = `[LinkSense] ${prefix}${topic}${name ? ` - ${name}` : ''}`
  const body =
    lang === 'zh'
      ? `姓名：${name}\n邮箱：${email}\n咨询方向：${topic}\n\n${message}`
      : `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`
  window.location.href = `mailto:hello@linksense.org?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

function FieldCopy({
  lang,
  zh,
  en,
  name,
  email,
  type,
  message,
}: {
  lang: 'zh' | 'en'
  zh: FormCopy
  en: FormCopy
  name: string
  email: string
  type: string
  message: string
}) {
  return (
    <>
      <div>
        <label htmlFor={name}>
          <T zh={zh.name} en={en.name} />
        </label>
        <input id={name} name="name" autoComplete="name" required />
      </div>
      <div>
        <label htmlFor={email}>
          <T zh={zh.email} en={en.email} />
        </label>
        <input
          id={email}
          name="email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          required
        />
      </div>
      <div className="full">
        <label htmlFor={type}>
          <T zh={zh.type} en={en.type} />
        </label>
        <select id={type} name="typeIndex" defaultValue="0">
          {zh.options.map((option, index) => (
            <option key={option} value={index}>
              {lang === 'en' ? (en.optionsEn[index] ?? option) : option}
            </option>
          ))}
        </select>
      </div>
      <div className="full">
        <label htmlFor={message}>
          <T zh={zh.message} en={en.message} />
        </label>
        <textarea id={message} name="message" rows={4} />
      </div>
    </>
  )
}

/** Inquiry form next to 「落地服务」 on the contact page. */
export function ServiceForm({
  zh,
  en,
}: {
  zh: ServiceFormCopy
  en: ServiceFormCopy
}) {
  const { lang } = useLang()

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const typeIndex = Number(data.get('typeIndex') ?? 0)
    const message = String(data.get('message') ?? '').trim()
    openMailto({
      lang,
      name,
      email,
      topicZh: zh.options[typeIndex] ?? '',
      topicEn: en.optionsEn[typeIndex] ?? zh.options[typeIndex] ?? '',
      message,
      prefixZh: '落地服务咨询 · ',
      prefixEn: 'Services inquiry · ',
    })
  }

  return (
    <form
      className="ls-form ls-svc-form"
      id="serviceForm"
      action="mailto:hello@linksense.org"
      method="post"
      encType="text/plain"
      onSubmit={onSubmit}
    >
      <h3>
        <T zh={zh.title} en={en.title} />
      </h3>
      <p className="ls-form-sub">
        <T zh={zh.sub} en={en.sub} />
      </p>
      <div className="ls-form-grid">
        <FieldCopy
          lang={lang}
          zh={zh}
          en={en}
          name="sfName"
          email="sfEmail"
          type="sfType"
          message="sfMsg"
        />
      </div>
      <div className="ls-form-act">
        <button className="ls-btn ls-btn-sm ls-btn-pri" type="submit">
          <T zh={zh.submit} en={en.submit} />
        </button>
        <span className="ls-form-tip">
          <T zh={zh.tip} en={en.tip} />{' '}
          <a href="mailto:hello@linksense.org">hello@linksense.org</a>
        </span>
      </div>
    </form>
  )
}

/** Final 「直接联系」 form on the contact page. */
export function ReachForm({ zh, en }: { zh: FormCopy; en: FormCopy }) {
  const { lang } = useLang()

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const typeIndex = Number(data.get('typeIndex') ?? 0)
    const message = String(data.get('message') ?? '').trim()
    openMailto({
      lang,
      name,
      email,
      topicZh: zh.options[typeIndex] ?? '',
      topicEn: en.optionsEn[typeIndex] ?? zh.options[typeIndex] ?? '',
      message,
      prefixZh: '',
      prefixEn: '',
    })
  }

  return (
    <form
      className="ls-form ls-contact-form"
      id="contactForm"
      action="mailto:hello@linksense.org"
      method="post"
      encType="text/plain"
      onSubmit={onSubmit}
    >
      <div className="ls-form-grid">
        <FieldCopy
          lang={lang}
          zh={zh}
          en={en}
          name="cfName"
          email="cfEmail"
          type="cfType"
          message="cfMsg"
        />
      </div>
      <div className="ls-form-act">
        <button className="ls-btn ls-btn-sm ls-btn-pri" type="submit">
          <T zh={zh.submit} en={en.submit} />
        </button>
        <span className="ls-form-tip">
          <T zh={zh.tip} en={en.tip} />
        </span>
      </div>
    </form>
  )
}
