// Service worker: shows a notification when the server pushes a new order
self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(
    self.registration.showNotification(data.title || "ONO Pizza", {
      body: data.body || "",
      icon: "/images/ono-logo.png",
      data: { url: data.url || "/admin/orders" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data.url));
});
