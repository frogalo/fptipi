import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Projekt from './Projekt';

vi.mock('@/utils/mathjax', () => ({ typesetMathJax: vi.fn(() => Promise.resolve()), hasLatex: () => false }));

describe('Projekt page (/projekt)', () => {
  it('renders download links for 20/20, 15/20, and guidelines PDFs, plus interactive 20/20 spreads', () => {
    render(
      <MemoryRouter>
        <Projekt />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: /Pomoc przy projekcie/i }),
    ).toBeInTheDocument();

    // Downloads are hidden inside collapsible menu by default
    const filesBtn = screen.getByRole('button', { name: /Pliki do pobrania/i });
    expect(filesBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryAllByRole('link', { name: /^Pobierz$/i })).toHaveLength(0);

    fireEvent.click(filesBtn);
    expect(filesBtn).toHaveAttribute('aria-expanded', 'true');
    const dlLinks = screen.getAllByRole('link', { name: /^Pobierz$/i });
    expect(dlLinks).toHaveLength(3);
    expect(dlLinks[0]).toHaveAttribute('download', 'FPTiTI_projekt_20_20.pdf');
    expect(dlLinks[1]).toHaveAttribute('download', 'FPTiTI_projekt_15_20.pdf');
    expect(dlLinks[2]).toHaveAttribute('download', 'FPTiTI_wytyczne_projekt.pdf');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(filesBtn).toHaveAttribute('aria-expanded', 'false');

    // All 11 PDF fragments render on the default 20/20 tab
    expect(screen.getAllByAltText(/Fragment strony/i)).toHaveLength(11);

    // Hotspot pin toggles active state and clears on Escape
    const pin = screen.getByRole('button', {
      name: /Punkt 2: Zakres i szczegółowość dokumentacji/i,
    });
    expect(pin).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(pin);
    expect(pin).toHaveAttribute('aria-pressed', 'true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(pin).toHaveAttribute('aria-pressed', 'false');

    // Zoom modal opens and closes with Escape
    const zoomBtn = screen.getByRole('button', {
      name: /Powiększ wycinek PDF: Strona tytułowa i spis treści/i,
    });
    fireEvent.click(zoomBtn);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('switches between 20/20 and 15/20 (with 6 grading remarks) tabs', () => {
    render(
      <MemoryRouter>
        <Projekt />
      </MemoryRouter>,
    );

    const tab20 = screen.getByRole('tab', { name: /Projekt 20\/20 pkt/i });
    const tab15 = screen.getByRole('tab', { name: /Projekt 15\/20 pkt/i });
    expect(screen.queryByRole('tab', { name: /Porównanie/i })).not.toBeInTheDocument();

    expect(tab20).toHaveAttribute('aria-selected', 'true');

    // ArrowRight switches to 15/20 tab
    fireEvent.keyDown(tab20.parentElement!, { key: 'ArrowRight' });
    expect(tab15).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/„teoria niepełna”/i)).toBeInTheDocument();
    expect(screen.getByText(/„\?\? × \?\? \?\?”/i)).toBeInTheDocument();
    expect(screen.getByText(/„Współ\. Dysp\.”/i)).toBeInTheDocument();
    expect(screen.getAllByAltText(/projektu 15\/20 pkt/i)).toHaveLength(7);
  });

  it('updates checklist and generates .xlsx workbook', () => {
    localStorage.clear();
    const createUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-xlsx');
    const revokeUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(
      <MemoryRouter>
        <Projekt />
      </MemoryRouter>,
    );

    expect(screen.queryByText(/Przykładowe wykresy do dokumentacji/i)).not.toBeInTheDocument();

    const firstCheckbox = screen.getAllByRole('checkbox')[0];
    expect(firstCheckbox).not.toBeChecked();
    fireEvent.click(firstCheckbox);
    expect(firstCheckbox).toBeChecked();

    fireEvent.click(screen.getByRole('button', { name: /Generuj arkusz \(\.xlsx\)/i }));
    expect(createUrlSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent(/Wygenerowano arkusz/i);

    createUrlSpy.mockRestore();
    revokeUrlSpy.mockRestore();
    clickSpy.mockRestore();
  });
});
