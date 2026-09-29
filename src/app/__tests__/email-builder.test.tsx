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
