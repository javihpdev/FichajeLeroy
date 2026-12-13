import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    window.localStorage.removeItem('fichaje-leroy-data');
    await TestBed.configureTestingModule({
      imports: [App],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Fichaje Leroy');
  });

  it('should add one hour and record yesterday for each click', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.click();
    fixture.detectChanges();
    expect(app.totalHours()).toBe(1);
    expect(app.hourLabel()).toBe('hora extra');

    button.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(app.totalHours()).toBe(2);
    expect(app.hourLabel()).toBe('horas extra');
    expect(app.dateCount()).toBe(2);
    expect(fixture.nativeElement.querySelectorAll('.date-entry')).toHaveLength(2);
    expect(fixture.nativeElement.querySelector('.date-copy strong')?.textContent).toMatch(
      /^\d{2}\/\d{2}\/\d{4}$/,
    );
  });

  it('persists data and supports deleting an hour and a date independently', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();

    const addHourButton = fixture.nativeElement.querySelector(
      '.add-hour-button',
    ) as HTMLButtonElement;
    addHourButton.click();
    addHourButton.click();
    fixture.detectChanges();

    const deleteHourButton = fixture.nativeElement.querySelector(
      '.remove-hour-button',
    ) as HTMLButtonElement;
    deleteHourButton.click();
    fixture.detectChanges();

    const deleteDateButton = fixture.nativeElement.querySelector(
      '.remove-date-button',
    ) as HTMLButtonElement;
    deleteDateButton.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.totalHours()).toBe(1);
    expect(fixture.componentInstance.dateCount()).toBe(1);
    fixture.destroy();

    const reloadedFixture = TestBed.createComponent(App);
    reloadedFixture.detectChanges();
    await reloadedFixture.whenStable();

    expect(reloadedFixture.componentInstance.totalHours()).toBe(1);
    expect(reloadedFixture.componentInstance.dateCount()).toBe(1);
    reloadedFixture.destroy();
  });
});
