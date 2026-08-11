import { Component, inject, signal } from '@angular/core';
import { ListComponent } from '../../components/list/list.component';
import { GifService } from '../../services/gifs.services';
import { Gif } from '../../interfaces/gif.interface';

@Component({
  selector: 'search-page',
  imports: [ListComponent],
  templateUrl: './search-page.component.html',
})
export default class SearchPageComponent {
  gifService = inject(GifService);
  gifs = signal<Gif[]>([]);

  onSearch(query: string) {
    console.log({ query });
    this.gifService.searchGifs(query).subscribe((gifs) => {
      console.log({ gifs });
      this.gifs.set(gifs);
    });
  }
}
