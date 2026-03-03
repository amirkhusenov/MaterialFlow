<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ProductionSuccessNotification extends Notification
{
    use Queueable;

    public function __construct(public $production)
    {
    }

    public function via($notifiable)
    {
        return ['database'];
    }

    public function toArray($notifiable)
    {
        return [
            'production_id' => $this->production->id,
            'product' => $this->production->product->name,
            'quantity' => $this->production->quantity,
            'message' => 'Production completed successfully'
        ];
    }
}
