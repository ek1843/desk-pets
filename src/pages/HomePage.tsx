import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAdmin } from '../context/AdminContext';
import { useToast } from '../context/ToastContext';
import { currentMonthYearLabel, nowIso } from '../utils/dateTime';
import AdminEditableSection from '../components/common/AdminEditableSection';
import RichTextRenderer from '../components/common/RichTextRenderer';
import RichTextEditor from '../components/common/RichTextEditor';
import ImageUploader from '../components/common/ImageUploader';
import { ALL_PAGE_IDS } from '../data/pageDefinitions';
import type { PageId } from '../types';

function renderCtaWithLink(text: string, targetRoute: string) {
  const match = text.match(/here/i);
  if (!match || match.index === undefined) {
    return (
      <>
        {text}{' '}
        <Link to={targetRoute} className="font-semibold underline text-[var(--color-primary-600)]">
          here
        </Link>
        .
      </>
    );
  }
  const before = text.slice(0, match.index);
  const word = text.slice(match.index, match.index + match[0].length);
  const after = text.slice(match.index + match[0].length);
  return (
    <>
      {before}
      <Link to={targetRoute} className="font-semibold underline text-[var(--color-primary-600)]">
        {word}
      </Link>
      {after}
    </>
  );
}

export default function HomePage() {
  const { appData, repository, refresh } = useData();
  const { isAdmin } = useAdmin();
  const { showToast } = useToast();
  const [editing, setEditing] = useState<
    null | 'heading' | 'richText' | 'featuredImage' | 'voteCta'
  >(null);

  const [headingDraft, setHeadingDraft] = useState('');
  const [richTextDraft, setRichTextDraft] = useState('');
  const [imageDraft, setImageDraft] = useState<{ src: string | null; alt: string }>({
    src: null,
    alt: '',
  });
  const [ctaDraft, setCtaDraft] = useState<{ text: string; linkPageId: PageId }>({
    text: '',
    linkPageId: 'vote',
  });

  if (!appData) return null;
  const { home, pages } = appData;

  async function toggleVisible(field: 'heading' | 'richText' | 'featuredImage' | 'voteCta') {
    await repository.updateHomeContent({
      [field]: { visible: !home[field].visible, updatedAt: nowIso() },
    } as never);
    await refresh();
    showToast('Section visibility updated.');
  }

  function startEdit(field: 'heading' | 'richText' | 'featuredImage' | 'voteCta') {
    if (field === 'heading') setHeadingDraft(home.heading.text);
    if (field === 'richText') setRichTextDraft(home.richText.html);
    if (field === 'featuredImage')
      setImageDraft({ src: home.featuredImage.src, alt: home.featuredImage.alt });
    if (field === 'voteCta')
      setCtaDraft({ text: home.voteCta.text, linkPageId: home.voteCta.linkPageId });
    setEditing(field);
  }

  async function saveHeading() {
    await repository.updateHomeContent({
      heading: { text: headingDraft, updatedAt: nowIso() },
    });
    await refresh();
    setEditing(null);
    showToast('Heading saved.');
  }

  async function saveRichText() {
    await repository.updateHomeContent({
      richText: { html: richTextDraft, updatedAt: nowIso() },
    });
    await refresh();
    setEditing(null);
    showToast('Content saved.');
  }

  async function saveImage() {
    await repository.updateHomeContent({
      featuredImage: { src: imageDraft.src, alt: imageDraft.alt, updatedAt: nowIso() },
    });
    await refresh();
    setEditing(null);
    showToast('Featured image saved.');
  }

  async function saveCta() {
    await repository.updateHomeContent({
      voteCta: { text: ctaDraft.text, linkPageId: ctaDraft.linkPageId, updatedAt: nowIso() },
    });
    await refresh();
    setEditing(null);
    showToast('Voting call-to-action saved.');
  }

  const targetPage = pages[home.voteCta.linkPageId] ?? pages.vote;

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <p className="text-center text-sm font-semibold tracking-wide uppercase text-[var(--color-primary-600)]">
        {currentMonthYearLabel()}
      </p>

      <AdminEditableSection
        isAdmin={isAdmin}
        visible={home.heading.visible}
        label="Heading"
        onToggleVisible={() => toggleVisible('heading')}
        onEdit={() => startEdit('heading')}
      >
        <h1 className="text-3xl sm:text-4xl font-extrabold text-center">{home.heading.text}</h1>
      </AdminEditableSection>

      {isAdmin && editing === 'heading' && (
        <div className="card p-4 space-y-3">
          <label htmlFor="home-heading" className="field-label">
            Heading text
          </label>
          <input
            id="home-heading"
            className="field-input"
            value={headingDraft}
            onChange={(e) => setHeadingDraft(e.target.value)}
            maxLength={120}
          />
          <div className="flex gap-2 justify-end">
            <button className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={saveHeading} disabled={!headingDraft.trim()}>
              Save
            </button>
          </div>
        </div>
      )}

      <AdminEditableSection
        isAdmin={isAdmin}
        visible={home.richText.visible}
        label="Rich-text section"
        onToggleVisible={() => toggleVisible('richText')}
        onEdit={() => startEdit('richText')}
      >
        <RichTextRenderer html={home.richText.html} className="text-center text-[var(--color-ink-800)]" />
      </AdminEditableSection>

      {isAdmin && editing === 'richText' && (
        <div className="card p-4 space-y-3">
          <p className="field-label">Rich-text content</p>
          <RichTextEditor
            value={richTextDraft}
            onChange={setRichTextDraft}
            ariaLabel="Home page rich text content"
            resetKey="home-richtext"
          />
          <div className="flex gap-2 justify-end">
            <button className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={saveRichText}>
              Save
            </button>
          </div>
        </div>
      )}

      <AdminEditableSection
        isAdmin={isAdmin}
        visible={home.featuredImage.visible}
        label="Featured image"
        onToggleVisible={() => toggleVisible('featuredImage')}
        onEdit={() => startEdit('featuredImage')}
      >
        {home.featuredImage.src ? (
          <img
            src={home.featuredImage.src}
            alt={home.featuredImage.alt}
            className="w-full max-w-xl mx-auto rounded-2xl shadow-[var(--shadow-card)] object-cover"
          />
        ) : (
          <div className="w-full max-w-xl mx-auto aspect-video rounded-2xl bg-[var(--color-cloud-50)] border border-dashed border-[var(--color-sky-200)] flex items-center justify-center text-sm text-[var(--color-ink-700)]">
            No featured image uploaded
          </div>
        )}
      </AdminEditableSection>

      {isAdmin && editing === 'featuredImage' && (
        <div className="card p-4 space-y-3">
          <ImageUploader
            label="featured image"
            altFieldId="home-featured-alt"
            src={imageDraft.src}
            alt={imageDraft.alt}
            onChange={(src, alt) => setImageDraft({ src, alt })}
            onAltChange={(alt) => setImageDraft((d) => ({ ...d, alt }))}
          />
          <div className="flex gap-2 justify-end">
            <button className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={saveImage}>
              Save
            </button>
          </div>
        </div>
      )}

      <AdminEditableSection
        isAdmin={isAdmin}
        visible={home.voteCta.visible}
        label="Voting call-to-action"
        onToggleVisible={() => toggleVisible('voteCta')}
        onEdit={() => startEdit('voteCta')}
      >
        <p className="text-center text-lg">{renderCtaWithLink(home.voteCta.text, targetPage.route)}</p>
      </AdminEditableSection>

      {isAdmin && editing === 'voteCta' && (
        <div className="card p-4 space-y-3">
          <label htmlFor="home-cta-text" className="field-label">
            Call-to-action sentence
          </label>
          <input
            id="home-cta-text"
            className="field-input"
            value={ctaDraft.text}
            onChange={(e) => setCtaDraft((d) => ({ ...d, text: e.target.value }))}
          />
          <p className="field-hint">Include the word "here" — it becomes the link automatically.</p>

          <label htmlFor="home-cta-link" className="field-label">
            Links to
          </label>
          <select
            id="home-cta-link"
            className="field-input"
            value={ctaDraft.linkPageId}
            onChange={(e) => setCtaDraft((d) => ({ ...d, linkPageId: e.target.value as PageId }))}
          >
            {ALL_PAGE_IDS.filter((id) => id !== 'settings' && id !== 'home').map((id) => (
              <option key={id} value={id}>
                {pages[id].menuLabel}
              </option>
            ))}
          </select>

          <div className="flex gap-2 justify-end">
            <button className="btn btn-secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={saveCta} disabled={!ctaDraft.text.trim()}>
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
