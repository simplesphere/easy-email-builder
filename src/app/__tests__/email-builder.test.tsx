import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import userEvent from '@testing-library/user-event';
import { EmailBuilder } from '../ui/email-builder';

function inCanvas() {
  return within(document.querySelector<HTMLElement>('[data-canvas]')!);
}

function setup(props: Partial<React.ComponentProps<typeof EmailBuilder>> = {}) {
  return render(<EmailBuilder storageKey={null} defaultTemplateId={null} {...props} />);
}

describe('EmailBuilder', () => {
  it('renders the empty canvas hint and settings panel by default', () => {
    setup();
    expect(inCanvas().getByText(/Drag a block from the left/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Email Settings' })).toBeInTheDocument();
  });

  it('seeds the welcome template when asked', () => {
    setup({ defaultTemplateId: 'welcome' });
    expect(inCanvas().getByText('Welcome to Acme!')).toBeInTheDocument();
    expect(inCanvas().getByText('Get Started')).toBeInTheDocument();
  });

  it('adds a heading from the sidebar and selects it', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole('button', { name: 'Heading' }));
    expect(inCanvas().getByText('Your heading here')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Heading', level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Style' })).toHaveAttribute('aria-selected', 'true');
  });

  it('opens the button dialog and inserts a button', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole('button', { name: 'Button' }));
    const dialog = screen.getByRole('dialog', { name: 'Add Button' });
    await user.clear(within(dialog).getByLabelText('Button text'));
    await user.type(within(dialog).getByLabelText('Button text'), 'Buy now');
    await user.click(within(dialog).getByRole('button', { name: 'Insert' }));
    expect(inCanvas().getByText('Buy now')).toBeInTheDocument();
  });

  it('supports undo and redo through the topbar', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole('button', { name: 'Divider' }));
    const undo = screen.getByRole('button', { name: /Undo/ });
    expect(undo).toBeEnabled();
    await user.click(undo);
    expect(inCanvas().getByText(/Drag a block from the left/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Redo/ }));
    expect(inCanvas().queryByText(/Drag a block from the left/)).not.toBeInTheDocument();
  });

  it('deletes a block from its action bar', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole('button', { name: 'Divider' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(inCanvas().getByText(/Drag a block from the left/)).toBeInTheDocument();
  });

  it('duplicates the selected block with mod+d and undoes with mod+z', async () => {
    const user = userEvent.setup();
    const { container } = setup();
    await user.click(screen.getByRole('button', { name: 'Divider' }));
    const root = container.querySelector<HTMLElement>('.eb-root')!;
    fireEvent.keyDown(root, { key: 'd', ctrlKey: true });
    expect(container.querySelectorAll('[data-block-id]')).toHaveLength(2);
    fireEvent.keyDown(root, { key: 'z', ctrlKey: true });
    expect(container.querySelectorAll('[data-block-id]')).toHaveLength(1);
    fireEvent.keyDown(root, { key: 'y', ctrlKey: true });
    expect(container.querySelectorAll('[data-block-id]')).toHaveLength(2);
  });

  it('renders the preview in a sandboxed iframe', async () => {
    const user = userEvent.setup();
    setup({ defaultTemplateId: 'welcome' });
    await user.click(screen.getByRole('button', { name: 'Preview' }));
    const frame = within(screen.getByRole('dialog', { name: 'Preview' })).getByTitle('Preview');
    expect(frame).toHaveAttribute('sandbox', '');
    expect(frame.getAttribute('srcdoc')).toContain('Welcome to Acme!');
  });

  it('keeps tab focus inside open dialogs', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole('button', { name: 'Button' }));
    const dialog = screen.getByRole('dialog', { name: 'Add Button' });
    for (let i = 0; i < 12; i += 1) {
      await user.tab();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }
  });

  it('switches device preview', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole('radio', { name: 'Mobile' }));
    expect(screen.getByRole('radio', { name: 'Mobile' })).toHaveAttribute('aria-checked', 'true');
  });

  it('applies a template from the popover', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole('button', { name: 'Templates' }));
    await user.click(screen.getByText('Newsletter'));
    expect(inCanvas().getByText('Monthly Update')).toBeInTheDocument();
  });

  it('exports through the onExport callback', async () => {
    const user = userEvent.setup();
    const onExport = jest.fn();
    setup({ onExport, defaultTemplateId: 'welcome' });
    await user.click(screen.getByRole('button', { name: 'More' }));
    await user.click(screen.getByRole('menuitem', { name: 'Export HTML' }));
    expect(onExport).toHaveBeenCalledTimes(1);
    expect(onExport.mock.calls[0]![0]).toContain('Welcome to Acme!');
  });

  it('updates the title', () => {
    setup();
    const input = screen.getByLabelText('Email title');
    fireEvent.change(input, { target: { value: 'Launch' } });
    expect(input).toHaveValue('Launch');
  });
});

describe('EmailBuilder extras', () => {
  it('inserts product, testimonial and footer blocks from the sidebar', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole('button', { name: 'Product' }));
    await user.click(screen.getByRole('button', { name: 'Testimonial' }));
    await user.click(screen.getByRole('button', { name: 'Footer' }));
    expect(inCanvas().getByText('Product name')).toBeInTheDocument();
    expect(inCanvas().getByText('Jane Doe')).toBeInTheDocument();
    expect(inCanvas().getByText('Unsubscribe')).toBeInTheDocument();
  });

  it('shows the not-configured notice when no ai provider is passed', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole('button', { name: 'AI assistant' }));
    expect(screen.getByText(/No AI provider is configured/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Generate' })).toBeDisabled();
  });

  it('generates blocks through a provider and replaces the canvas', async () => {
    const user = userEvent.setup();
    const ai = {
      complete: jest
        .fn()
        .mockResolvedValue(
          '{"subject":"Big launch","preheader":"","blocks":[{"type":"heading","html":"Generated heading"},{"type":"footer"}]}',
        ),
    };
    setup({ ai, defaultTemplateId: 'welcome' });
    await user.click(screen.getByRole('button', { name: 'AI assistant' }));
    await user.type(screen.getByLabelText(/What should this email say/), 'Launch');
    await user.click(screen.getByRole('button', { name: 'Generate' }));
    expect(await inCanvas().findByText('Generated heading')).toBeInTheDocument();
    expect(inCanvas().queryByText('Welcome to Acme!')).not.toBeInTheDocument();
    expect(ai.complete).toHaveBeenCalledTimes(1);
  });

  it('rewrites the selected text block', async () => {
    const user = userEvent.setup();
    const ai = { complete: jest.fn().mockResolvedValue('Rewritten copy') };
    setup({ ai });
    await user.click(screen.getByRole('button', { name: 'Text' }));
    await user.click(screen.getByRole('button', { name: 'Rewrite with AI' }));
    await user.click(screen.getByRole('button', { name: 'Make shorter' }));
    expect(await inCanvas().findByText('Rewritten copy')).toBeInTheDocument();
  });
});

describe('EmailBuilder onChange', () => {
  it('does not loop when an inline onChange re-renders the host', () => {
    jest.useFakeTimers();
    const spy = jest.fn();
    function Host() {
      const [, setCount] = useState(0);
      return (
        <EmailBuilder
          storageKey={null}
          defaultTemplateId={null}
          onChange={(doc) => {
            spy(doc);
            setCount((c) => c + 1);
          }}
        />
      );
    }
    render(<Host />);
    fireEvent.change(screen.getByLabelText('Email title'), { target: { value: 'Launch' } });
    for (let i = 0; i < 5; i += 1) {
      act(() => {
        jest.advanceTimersByTime(1000);
      });
    }
    expect(spy).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});

describe('EmailBuilder settings button', () => {
  it('toggles the settings panel and brings it back from block properties', async () => {
    const user = userEvent.setup();
    setup();
    const toggle = screen.getByRole('button', { name: 'Brand & email settings' });
    const heading = () => screen.queryByRole('heading', { name: 'Email Settings' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(toggle);
    expect(heading()).not.toBeInTheDocument();
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await user.click(screen.getByRole('button', { name: 'Heading' }));
    expect(heading()).not.toBeInTheDocument();
    await user.click(toggle);
    expect(heading()).toBeInTheDocument();
  });
});

describe('EmailBuilder persistence', () => {
  afterEach(() => window.localStorage.clear());

  it('saves an edit made right before unmount and restores it over the seed', () => {
    const { unmount } = render(<EmailBuilder storageKey="test:doc" defaultTemplateId={null} />);
    fireEvent.change(screen.getByLabelText('Email title'), { target: { value: 'Launch' } });
    unmount();
    render(
      <EmailBuilder
        storageKey="test:doc"
        defaultTemplateId={null}
        initialDocument={{ title: 'Seed' }}
      />,
    );
    expect(screen.getByLabelText('Email title')).toHaveValue('Launch');
  });
});

describe('EmailBuilder code view', () => {
  it('applies edited html back to the canvas and strips scripts', async () => {
    const user = userEvent.setup();
    setup({ defaultTemplateId: 'welcome' });
    await user.click(screen.getByRole('radio', { name: 'Code' }));
    const editor = screen.getByLabelText<HTMLTextAreaElement>('Email body HTML, editable');
    expect(editor.value).toContain('<!--eb:block');
    expect(editor.value).toContain('\n  <tr>');
    fireEvent.change(editor, {
      target: {
        value: editor.value
          .replace('Welcome to Acme!', 'Edited<script>bad()</script>')
          .replace('>Get Started<', '>Go now<'),
      },
    });
    await user.click(screen.getByRole('button', { name: 'Apply changes' }));
    await user.click(screen.getByRole('radio', { name: 'Design' }));
    expect(inCanvas().getByText('Edited')).toBeInTheDocument();
    expect(inCanvas().getByText('Go now')).toBeInTheDocument();
    expect(document.querySelector('[data-canvas] script')).toBeNull();
    await user.click(screen.getByRole('button', { name: /Undo/ }));
    expect(inCanvas().getByText('Welcome to Acme!')).toBeInTheDocument();
  });

  it('applies pending edits when switching back to design', async () => {
    const user = userEvent.setup();
    setup({ defaultTemplateId: 'welcome' });
    await user.click(screen.getByRole('radio', { name: 'Code' }));
    const editor = screen.getByLabelText<HTMLTextAreaElement>('Email body HTML, editable');
    fireEvent.change(editor, {
      target: { value: editor.value.replace('Welcome to Acme!', 'Auto applied') },
    });
    await user.click(screen.getByRole('radio', { name: 'Design' }));
    expect(inCanvas().getByText('Auto applied')).toBeInTheDocument();
    expect(screen.getAllByText('Code changes applied')).toHaveLength(1);
  });

  it('shows the full export read only', async () => {
    const user = userEvent.setup();
    setup({ defaultTemplateId: 'welcome' });
    await user.click(screen.getByRole('radio', { name: 'Code' }));
    await user.click(screen.getByRole('tab', { name: 'Full HTML' }));
    const full = screen.getByLabelText<HTMLTextAreaElement>('Full exported HTML, read only');
    expect(full).toHaveAttribute('readonly');
    expect(full.value).toContain('<!DOCTYPE html>');
    expect(full.value).not.toContain('eb:block');
  });
});

describe('EmailBuilder accessibility and ai menu', () => {
  it('seeds the showcase template by default', () => {
    render(<EmailBuilder storageKey={null} />);
    expect(inCanvas().getByText('Build emails people love to open')).toBeInTheDocument();
    expect(document.querySelectorAll('[data-block-id]').length).toBeGreaterThan(30);
  });

  it('shows a tooltip for sidebar tools on hover', () => {
    setup();
    fireEvent.pointerOver(screen.getByRole('button', { name: 'Heading' }));
    expect(screen.getByRole('tooltip', { hidden: true })).toHaveTextContent('Heading');
    fireEvent.keyDown(screen.getByRole('button', { name: 'Heading' }), { key: 'Escape' });
    expect(screen.queryByRole('tooltip', { hidden: true })).not.toBeInTheDocument();
  });

  it('selects a block from the keyboard', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole('button', { name: 'Divider' }));
    await user.keyboard('{Escape}');
    const block = screen.getByRole('group', { name: 'Divider block' });
    act(() => block.focus());
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  it('returns focus to the opener when a dialog closes', async () => {
    const user = userEvent.setup();
    setup();
    const opener = screen.getByRole('button', { name: 'Preview' });
    await user.click(opener);
    await user.keyboard('{Escape}');
    expect(opener).toHaveFocus();
  });

  it('proofreads every text block from the ai menu', async () => {
    const user = userEvent.setup();
    const ai = {
      complete: jest.fn(async ({ prompt }: { prompt: string }) => {
        const items = JSON.parse(prompt) as Array<{ id: string; html: string }>;
        return JSON.stringify([
          { id: items[0]!.id, html: 'Fixed <b>heading</b><img src=x onerror="bad()">' },
          { id: 'unknown', html: 'ignored' },
        ]);
      }),
    };
    setup({ ai, defaultTemplateId: 'welcome' });
    await user.click(screen.getByRole('button', { name: 'AI' }));
    await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.getByRole('tab', { name: 'Proofread' })).toHaveAttribute('aria-selected', 'true');
    await user.click(screen.getByRole('button', { name: 'Check spelling' }));
    expect(await inCanvas().findByText('heading')).toBeInTheDocument();
    expect(document.querySelector('[data-canvas] img[onerror]')).toBeNull();
    expect(inCanvas().queryByText('ignored')).not.toBeInTheDocument();
  });
});
