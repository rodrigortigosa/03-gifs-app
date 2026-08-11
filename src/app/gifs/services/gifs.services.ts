import { HttpClient } from '@angular/common/http';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { environment } from '@environments/environment';
import type { GiphyResponse } from '../interfaces/giphy.interfaces';
import { Gif } from '../interfaces/gif.interface';
import { GifMapper } from '../mapper/gif.mapper';
import { map, Observable, tap } from 'rxjs';

// {
//   'goku': [gif1, gif2, gif3],
//   'saitama': [gif1, gif2, gif3],
//   'dragon ball': [gif1, gif2, gif3],
// }

// Record<string, Gif[]>

const GIF_KEY = 'gifs';
const LIMIT = 20;

const loadFromLocalStorage = () => {
  const gifsFromLocalStorage = localStorage.getItem(GIF_KEY) ?? '{}'; //Record<string, Gif[]>
  const gifs = JSON.parse(gifsFromLocalStorage);
  return gifs;
};

@Injectable({ providedIn: 'root' })
export class GifService {
  private http = inject(HttpClient);

  trendingGifs = signal<Gif[]>([]);
  isTrendingGifsLoading = signal(false);
  private trendingPage = signal(0);

  trendingGifsGroup = computed<Gif[][]>(() => {
    const groups = [];
    for (let i = 0; i < this.trendingGifs().length; i += 3) {
      groups.push(this.trendingGifs().slice(i, i + 3));
    }
    return groups; // [ [gif1, gif2, gif3], [gif1, gif2, gif3], [gif1, gif2, gif3] ]
  });

  searchHistory = signal<Record<string, Gif[]>>(loadFromLocalStorage());
  searchHistoryKeys = computed(() => Object.keys(this.searchHistory()));

  constructor() {
    this.loadTrendingGifs();
    console.log('Servicio creado');
  }

  saveGifsToLocalStorage = effect(() => {
    const historyString = JSON.stringify(this.searchHistory());
    localStorage.setItem(GIF_KEY, historyString);
  });

  loadTrendingGifs(): void {
    if (this.isTrendingGifsLoading()) return;

    this.isTrendingGifsLoading.set(true);

    this.http
      .get<GiphyResponse>(`${environment.giphyUrlApi}/gifs/trending`, {
        params: {
          api_key: environment.giphyApiKey,
          limit: LIMIT,
          offset: this.trendingPage() * LIMIT,
        },
      })
      .subscribe((response) => {
        const gifs = GifMapper.mapGihpyItemsToGifArray(response.data);
        this.trendingGifs.update((currentGifs) => [...currentGifs, ...gifs]);
        this.trendingPage.update((currentPage) => currentPage + 1);
        this.isTrendingGifsLoading.set(false);
      });
  }

  searchGifs(query: string): Observable<Gif[]> {
    return (
      this.http
        .get<GiphyResponse>(`${environment.giphyUrlApi}/gifs/search`, {
          params: {
            api_key: environment.giphyApiKey,
            limit: 20,
            q: query,
          },
        })
        // .subscribe((response) => {
        //   const gifs = GifMapper.mapGihpyItemsToGifArray(response.data);
        // });
        .pipe(
          map(({ data }) => data),
          map((items) => GifMapper.mapGihpyItemsToGifArray(items)),
          tap((items) => {
            this.searchHistory.update((history) => ({
              ...history,
              [query.toLowerCase()]: items,
            }));
          }),
        )
    );
  }

  getHistoryGifs(query: string): Gif[] {
    return this.searchHistory()[query] ?? [];
  }
}
