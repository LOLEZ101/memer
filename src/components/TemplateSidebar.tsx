import { MEME_TEMPLATES } from '../templates';

type TemplateSidebarProps = {
  activeImageUrl: string | null;
  onTemplateSelect: (url: string) => void;
};

export function TemplateSidebar({
  activeImageUrl,
  onTemplateSelect,
}: TemplateSidebarProps) {
  return (
    <aside className="template-sidebar" aria-label="Meme templates">
      <div className="template-sidebar-list">
        {MEME_TEMPLATES.map((template) => (
          <button
            key={template.id}
            type="button"
            className={`template-sidebar-thumb ${
              activeImageUrl === template.url ? 'template-sidebar-thumb--active' : ''
            }`}
            onClick={() => onTemplateSelect(template.url)}
            title={template.name}
            aria-label={template.name}
          >
            <img src={template.url} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </aside>
  );
}
