# Creates everything the demo needs inside Chatwoot, so nothing has to be clicked together by hand:
#   admin account, "ONO Pizza" website chat (red widget), a WhatsApp inbox for WAHA,
#   your access token, and the webhook to n8n.
# Run by setup.ps1 with: rails runner /tmp/bootstrap-chatwoot.rb
# Safe to run again: it reuses what already exists.
require 'json'

email    = ENV.fetch('ONO_ADMIN_EMAIL')
password = ENV.fetch('ONO_ADMIN_PASSWORD')
site_url = ENV.fetch('ONO_SITE_URL', 'http://localhost:5173')
hook_url = ENV.fetch('ONO_WEBHOOK_URL', 'http://n8n:5678/webhook/chatwoot')

# Skip the first-visit "create the installation" screen, because we create it here
Redis::Alfred.delete(Redis::Alfred::CHATWOOT_INSTALLATION_ONBOARDING)

user    = User.find_by(email: email)
account = Account.find_by(name: 'ONO Pizza')

if account.nil?
  user, account = AccountBuilder.new(
    account_name: 'ONO Pizza',
    user_full_name: 'ONO Admin',
    email: email,
    user: user,
    user_password: password,
    super_admin: true,
    confirmed: true
  ).perform
end
user ||= account.users.first

# Skip the setup wizard that Chatwoot shows to new accounts
account.custom_attributes = (account.custom_attributes || {}).except('onboarding_step')
account.save!

channel = Channel::WebWidget.find_by(account_id: account.id)
channel ||= Channel::WebWidget.create!(
  account: account,
  website_url: site_url,
  widget_color: '#d81f2a',
  welcome_title: 'Hi from ONO Pizza',
  welcome_tagline: 'Ask about the menu, hours or booking'
)

inbox = Inbox.find_by(account_id: account.id, channel_type: 'Channel::WebWidget', channel_id: channel.id)
inbox ||= Inbox.create!(account: account, channel: channel, name: 'ONO Pizza')
InboxMember.find_or_create_by!(user: user, inbox: inbox)

# A second inbox for WhatsApp. WAHA's built-in Chatwoot app delivers WhatsApp messages into it
# and sends staff and bot replies back out. (API-type inbox, no address needed.)
api_channel = Channel::Api.find_by(account_id: account.id)
api_channel ||= Channel::Api.create!(account: account)
api_inbox = Inbox.find_by(account_id: account.id, channel_type: 'Channel::Api', channel_id: api_channel.id)
api_inbox ||= Inbox.create!(account: account, channel: api_channel, name: 'ONO WhatsApp')
InboxMember.find_or_create_by!(user: user, inbox: api_inbox)

Webhook.find_or_create_by!(account_id: account.id, url: hook_url) do |hook|
  hook.subscriptions = ['message_created']
end

puts "ONO_RESULT #{JSON.generate(
  account_id: account.id,
  website_token: channel.website_token,
  api_token: user.access_token.token,
  whatsapp_inbox_id: api_inbox.id,
  whatsapp_inbox_identifier: api_channel.identifier
)}"
