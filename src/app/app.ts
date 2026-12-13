import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';

interface SavedFichajeData {
  totalHours: number;
  recordedDates: readonly string[];
}

const STORAGE_KEY = 'fichaje-leroy-data';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  readonly totalHours = signal(0);
  readonly recordedDates = signal<readonly string[]>([]);
  readonly dateCount = computed(() => this.recordedDates().length);
  readonly hourLabel = computed(() =>
    this.totalHours() === 1 ? 'hora extra' : 'horas extra',
  );
  readonly isReady = signal(false);
  readonly storageError = signal<string | null>(null);

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  constructor() {
    afterNextRender(() => this.restoreData());
  }

  addHour(): void {
    if (!this.isReady()) return;

    this.totalHours.update((hours) => hours + 1);
    this.recordedDates.update((dates) => [...dates, this.getYesterdayDate()]);
    this.persistData();
  }

  removeHour(): void {
    if (!this.isReady() || this.totalHours() === 0) return;

    this.totalHours.update((hours) => hours - 1);
    this.persistData();
  }

  removeDate(index: number): void {
    const dates = this.recordedDates();
    if (!this.isReady() || index < 0 || index >= dates.length) return;

    this.recordedDates.set(dates.filter((_, dateIndex) => dateIndex !== index));
    this.persistData();
  }

  private restoreData(): void {
    if (!this.isBrowser) return;

    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        const parsed: unknown = JSON.parse(saved);
        if (!this.isSavedData(parsed)) {
          throw new Error('Los datos guardados tienen un formato no válido.');
        }

        this.totalHours.set(parsed.totalHours);
        this.recordedDates.set(parsed.recordedDates);
      }
    } catch (error) {
      console.error('No se pudieron cargar los datos guardados.', error);
      this.storageError.set('No se pudieron cargar los datos guardados.');
    } finally {
      this.isReady.set(true);
    }
  }

  private persistData(): void {
    if (!this.isBrowser) return;

    const data: SavedFichajeData = {
      totalHours: this.totalHours(),
      recordedDates: this.recordedDates(),
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      this.storageError.set(null);
    } catch (error) {
      console.error('No se pudieron guardar los datos.', error);
      this.storageError.set('No se pudieron guardar los cambios en este dispositivo.');
    }
  }

  private isSavedData(value: unknown): value is SavedFichajeData {
    if (typeof value !== 'object' || value === null) return false;

    const data = value as Partial<SavedFichajeData>;
    return (
      typeof data.totalHours === 'number' &&
      Number.isSafeInteger(data.totalHours) &&
      data.totalHours >= 0 &&
      Array.isArray(data.recordedDates) &&
      data.recordedDates.every((date: unknown) => typeof date === 'string')
    );
  }

  private getYesterdayDate(): string {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const day = String(yesterday.getDate()).padStart(2, '0');
    const month = String(yesterday.getMonth() + 1).padStart(2, '0');

    return `${day}/${month}/${yesterday.getFullYear()}`;
  }
}
