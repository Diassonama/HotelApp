import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { AiChatComponent } from './ai-chat.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [
    AiChatComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    SharedModule
  ],
  exports: [
    AiChatComponent
  ]
})
export class AiChatModule { }
