import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgClass } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
    catchError,
    debounceTime,
    distinctUntilChanged,
    finalize,
    from,
    of,
    switchMap,
    tap,
} from 'rxjs';

import { Sidebar } from '../../components/sidebar/sidebar';
import { GenericInput } from '../../components/input/generic-input/generic-input';
import { GenericButton } from '../../components/buttons/generic-button';
import { CategoryService } from '../../core/category/category.service';
import { CategoryModel } from '../../core/category/CategoryModel';
import { EventService } from '../../core/event/event.service';
import { CreateEventModel } from '../../core/event/event.model';
import { PlaceDetails, PlaceProvider, PlaceSuggestion } from '../../core/places/place-provider';
import { compressImage } from '../../core/utils/image-compressor';
import { ToastService } from '../../core/toaster/toaster.service';
import { ToasterComponent } from '../../components/toaster/toaster';
import { ToasterSuccessEventMessage } from '../../enum/toaster/toaster-enum';
import { Icon } from '../../components/icon/icon';

interface NewEventForm {
    eventName: FormControl<string>;
    category: FormControl<string>;
    description: FormControl<string>;
    dateStart: FormControl<string>;
    timeStart: FormControl<string>;
    timeEnd: FormControl<string>;
    localization: FormControl<string>;
    city: FormControl<string>;
    spots: FormControl<number>;
}

@Component({
    selector: 'app-new-event',
    standalone: true,
    imports: [Sidebar, GenericInput, GenericButton, NgClass, ReactiveFormsModule, Icon],
    templateUrl: 'newEvent.html',
})
export class NewEvent implements OnInit {
    private readonly categoryService = inject(CategoryService);
    private readonly eventService = inject(EventService);
    private readonly places = inject(PlaceProvider);
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);
    private readonly destroyRef = inject(DestroyRef);
    private readonly toasterService = inject(ToastService);

    readonly categories = signal<CategoryModel[]>([]);
    readonly loading = signal(true);
    readonly categoryValue = signal<CategoryModel | null>(null);

    readonly selectedImage = signal<File | null>(null);
    readonly imagePreview = signal<string | null>(null);

    readonly suggestions = signal<PlaceSuggestion[]>([]);
    readonly placeSelected = signal(false);
    readonly localizationTyped = signal('');
    readonly searchFinished = signal(true);
    readonly placeDetails = signal<PlaceDetails | null>(null);

    readonly showCityInput = computed(
        () =>
            this.localizationTyped().trim().length > 0 &&
            !this.placeSelected() &&
            this.searchFinished(),
    );

    private readonly allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
    private readonly maxOriginalSize = 25 * 1024 * 1024;
    private readonly maxImageSize = 5 * 1024 * 1024;

    readonly submitting = signal(false);
    readonly errorMessage = signal<string | null>(null);
    private readonly categoryError = 'Escolha uma categoria';
    

    readonly editingId = signal<string | null>(null);
    readonly isEditing = computed(() => this.editingId() !== null);
    readonly loadingEvent = signal(false);
    private readonly currentImageUrl = signal<string | null>(null);

    readonly form = new FormGroup<NewEventForm>({
        eventName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
        category: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
        description: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
        dateStart: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
        timeStart: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
        timeEnd: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
        localization: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
        city: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
        spots: new FormControl(0, {
            nonNullable: true,
            validators: [Validators.required, Validators.min(2), Validators.max(1000)],
        }),
    });

    ngOnInit(): void {
        this.loadCategories();
        this.listenLocalizationChanges();

        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.editingId.set(id);
            this.loadEventForEdit(id);
        }
    }

    private loadEventForEdit(id: string): void {
        this.loadingEvent.set(true);

        this.eventService
            .getEventById(id)
            .pipe(finalize(() => this.loadingEvent.set(false)))
            .subscribe({
                next: (ev) => {
                    const start = new Date(ev.dateTimeStart);
                    const end = new Date(ev.dateTimeEnd);

                    this.form.patchValue({
                        eventName: ev.title,
                        category: ev.categoryId,
                        description: ev.description,
                        dateStart: this.toDateInput(start),
                        timeStart: this.toTimeInput(start),
                        timeEnd: this.toTimeInput(end),
                        city: ev.city,
                        spots: ev.maxCapacity,
                    });
                    this.form.controls.localization.setValue(ev.localization, { emitEvent: false });

                    this.categoryValue.set({ id: ev.categoryId, name: ev.categoryName });
                    this.placeDetails.set({
                        placeName: ev.placeName ?? undefined,
                        street: ev.street ?? undefined,
                        district: ev.district ?? undefined,
                        state: ev.state ?? undefined,
                        latitude: ev.latitude ?? undefined,
                        longitude: ev.longitude ?? undefined,
                    });
                    this.localizationTyped.set(ev.localization);
                    this.placeSelected.set(true);
                    this.currentImageUrl.set(ev.urlImage);
                    this.imagePreview.set(ev.urlImage);
                },
                error: (err) => this.errorMessage.set(this.extractError(err)),
            });
    }

    private toDateInput(d: Date): string {
        const pad = (n: number) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }

    private toTimeInput(d: Date): string {
        const pad = (n: number) => String(n).padStart(2, '0');
        return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    private loadCategories(): void {
        this.categoryService.getCategories().subscribe({
            next: (data) => {
                this.categories.set(data);
                this.loading.set(false);
            },
            error: (error) => {
                console.log(error);
                this.loading.set(false);
            },
        });
    }

    private listenLocalizationChanges(): void {
        this.form.controls.localization.valueChanges
            .pipe(
                tap((text) => {
                    if (this.placeSelected()) {
                        this.form.controls.city.setValue('');
                        this.placeDetails.set(null);
                        this.placeSelected.set(false);
                    }
                    this.localizationTyped.set(text);
                    this.searchFinished.set(false);
                }),
                debounceTime(700),
                distinctUntilChanged(),
                switchMap((text) =>
                    text.trim().length < 4
                        ? of([] as PlaceSuggestion[])
                        : from(this.places.search(text)).pipe(
                              catchError(() => of([] as PlaceSuggestion[])),
                          ),
                ),
                takeUntilDestroyed(this.destroyRef),
            )
            .subscribe((list) => {
                this.suggestions.set(list);
                this.searchFinished.set(true);
            });
    }

    async selectPlace(suggestion: PlaceSuggestion): Promise<void> {
        const { localization, city, ...details } = await this.places.resolve(suggestion);

        this.form.controls.localization.setValue(localization, { emitEvent: false });
        this.form.controls.city.setValue(city);
        this.placeDetails.set(details);
        this.localizationTyped.set(localization);
        this.placeSelected.set(true);
        this.suggestions.set([]);
        this.errorMessage.set(null);
    }

    selectCategory(category: CategoryModel): void {
        this.categoryValue.set(category);
        this.form.controls.category.setValue(category.id);
        if (this.errorMessage() === this.categoryError) {
            this.errorMessage.set(null);
        }
    }

    async onImageSelected(event: Event): Promise<void> {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0] ?? null;

        if (!file) {
            return;
        }

        if (!this.allowedImageTypes.includes(file.type)) {
            this.errorMessage.set('Formato inválido. Use JPG, PNG ou WEBP.');
            input.value = '';
            return;
        }

        if (file.size > this.maxOriginalSize) {
            this.errorMessage.set('A imagem é muito grande (máximo 25 MB).');
            input.value = '';
            return;
        }

        let finalFile: File;

        try {
            finalFile = await compressImage(file);
        } catch {
            this.errorMessage.set('Não foi possível processar essa imagem. Tente outra.');
            input.value = '';
            return;
        }

        if (finalFile.size > this.maxImageSize) {
            this.errorMessage.set('A imagem continua acima de 5 MB. Tente uma menor.');
            input.value = '';
            return;
        }

        this.errorMessage.set(null);

        const previousPreview = this.imagePreview();
        if (previousPreview) {
            URL.revokeObjectURL(previousPreview);
        }

        this.selectedImage.set(finalFile);
        this.imagePreview.set(URL.createObjectURL(finalFile));
    }

    private extractError(err: any): string {
        if (err.status === 413) {
            return 'A imagem deve ter no máximo 5 MB.';
        }

        const e = err.error;

        if (Array.isArray(e?.errors)) {
            return e.errors[0];
        }

        if (e?.errors && typeof e.errors === 'object') {
            const first = (Object.values(e.errors).flat() as string[])[0];
            if (first) return first;
        }

        return e?.title ?? (this.isEditing()
            ? 'Não foi possível salvar o evento'
            : 'Não foi possível criar o evento');
    }

    cancel(): void {
        const editingId = this.editingId();
        if (editingId) {
            void this.router.navigate(['/events', editingId]);
            return;
        }
        void this.router.navigate(['/events']);
    }

    submit(): void {
        if (this.submitting()) {
            return;
        }

        const image = this.selectedImage();

        if (this.form.invalid) {
            this.form.markAllAsTouched();
            if (this.form.controls.category.invalid) {
                this.errorMessage.set(this.categoryError);
            }
            return;
        }

        const editingId = this.editingId();
        const existingImageUrl = this.currentImageUrl();

        if (!image && !(editingId && existingImageUrl)) {
            this.errorMessage.set('Selecione uma imagem para o evento');
            return;
        }

        const v = this.form.getRawValue();

        const start = new Date(`${v.dateStart}T${v.timeStart}`);
        const end = new Date(`${v.dateStart}T${v.timeEnd}`);

        if (v.timeEnd === v.timeStart) {
            this.errorMessage.set('O término deve ser depois do início');
            return;
        }

        if (end < start) end.setDate(end.getDate() + 1);

        this.submitting.set(true);
        this.errorMessage.set(null);

        const imageUrl$ = image
            ? this.eventService.uploadImage(image)
            : of({ url: existingImageUrl! });

        imageUrl$
            .pipe(
                switchMap(({ url }) => {
                    const payload: CreateEventModel = {
                        title: v.eventName,
                        description: v.description,
                        dateTimeStart: start.toISOString(),
                        dateTimeEnd: end.toISOString(),
                        localization: v.localization,
                        maxCapacity: v.spots,
                        city: v.city.trim(),
                        ...this.placeDetails(),
                        urlImage: url,
                        categoryId: v.category,
                    };
                    return editingId
                        ? this.eventService.updateEvent(editingId, payload)
                        : this.eventService.createEvent(payload);
                }),
                finalize(() => this.submitting.set(false)),
            )
            .subscribe({
                next: () => {
                    if(editingId){
                        void this.router.navigate(['/events', editingId]);
                        this.toasterService.success(ToasterSuccessEventMessage.edited_event);
                        return;
                    } 
                    
                    void this.router.navigate(['/events']);
                    this.toasterService.success(ToasterSuccessEventMessage.new_event);
                },
                error: (err) => {
                    console.error('Erro ao salvar evento:', err.status, err.error);
                    this.errorMessage.set(this.extractError(err));
                },
            });
    }
}