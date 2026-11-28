#pragma once

#include <QWidget>

// Community and support cards (PayPal donation, YouTube). Shown in the help dialog.
QWidget *widget_create_paypal_card(QWidget *parent);
QWidget *widget_create_youtube_card(QWidget *parent);

// Opens the help dialog (quick start, community, resources). Used by the dock info button.
void show_troubleshooting_dialog(QWidget *parent);
