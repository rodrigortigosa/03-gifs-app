import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { GifService } from '../../services/gifs.services';
import { ListComponent } from "../../components/list/list.component";

@Component({
  selector: 'history-page',
  imports: [ListComponent],
  templateUrl: './history-page.component.html',
})
export default class HistoryPageComponent {
  gifService = inject(GifService);

  activeRoute = inject(ActivatedRoute);
  // query = this.activeRoute.params.subscribe((params) => params['query']);
  query = toSignal(this.activeRoute.params.pipe(map((params) => params['query'])));

  gifsByKey = computed(() => this.gifService.getHistoryGifs(this.query()));
}
