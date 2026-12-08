import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreatorDraftsComponent } from './creator-drafts.component';

describe('CreatorDraftsComponent', () => {
  let component: CreatorDraftsComponent;
  let fixture: ComponentFixture<CreatorDraftsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreatorDraftsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CreatorDraftsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
