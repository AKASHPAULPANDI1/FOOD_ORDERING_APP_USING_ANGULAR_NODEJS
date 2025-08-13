import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminFoodInventoryComponent } from './admin-food-inventory.component';

describe('AdminFoodInventoryComponent', () => {
  let component: AdminFoodInventoryComponent;
  let fixture: ComponentFixture<AdminFoodInventoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AdminFoodInventoryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminFoodInventoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
