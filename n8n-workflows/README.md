# 📋 Guía de Configuración de Workflows n8n - Taller 4

## 🚀 Acceso a n8n

1. Asegúrate de que los contenedores estén corriendo:
   ```bash
   docker-compose up -d
   ```

2. Accede a n8n: **http://localhost:5678**
   - Usuario: `admin`
   - Contraseña: `uleam2025`

---

## 📥 Importar Workflows

En n8n:
1. Click en **"..."** (menú) → **"Import from File"**
2. Selecciona cada archivo JSON de la carpeta `n8n-workflows/`
3. Repite para los 3 workflows

---

## 🔧 Configuración de Credenciales

### 1️⃣ Telegram Bot

1. Habla con **@BotFather** en Telegram
2. Envía `/newbot` y sigue las instrucciones
3. Copia el **Token** que te da
4. En n8n: **Settings** → **Credentials** → **Add Credential** → **Telegram**
5. Pega el token

**Obtener Chat ID:**
- Inicia conversación con tu bot
- Visita: `https://api.telegram.org/bot<TU_TOKEN>/getUpdates`
- Busca `"chat":{"id": XXXXXX}` - ese es tu Chat ID

### 2️⃣ OpenAI API (para IA)

1. Ve a https://platform.openai.com/api-keys
2. Crea una API Key
3. En n8n: **Settings** → **Credentials** → **Add Credential** → **OpenAI**
4. Pega la API Key

### 3️⃣ Google Sheets

1. En n8n: **Settings** → **Credentials** → **Add Credential** → **Google Sheets OAuth2**
2. Necesitas crear credenciales en Google Cloud Console:
   - Proyecto nuevo → APIs & Services → Credentials → OAuth 2.0 Client ID
   - Tipo: Web application
   - Redirect URI: `http://localhost:5678/rest/oauth2-credential/callback`
3. Autoriza el acceso
4. Crea un Google Sheet y copia su ID de la URL

---

## 📌 Configurar cada Workflow

### Workflow 1: Notificación Telegram con IA

1. Abre el workflow importado
2. En nodo **"Procesar con IA"**: Selecciona tu credencial OpenAI
3. En nodo **"Enviar Telegram"**: 
   - Selecciona credencial Telegram
   - Cambia `CONFIGURAR_CHAT_ID` por tu Chat ID
4. **Activa** el workflow (toggle arriba a la derecha)

### Workflow 2: Sincronización Google Sheets

1. Abre el workflow
2. En nodo **"Registrar en Sheets"**:
   - Selecciona credencial Google Sheets
   - En Document: selecciona tu hoja de cálculo
   - En Sheet: selecciona "Hoja1"
3. **Activa** el workflow

### Workflow 3: Sistema de Alertas

1. Abre el workflow
2. En nodos **"Alerta Crítica"** y **"Notificación Normal"**:
   - Selecciona credencial Telegram
   - Cambia `CONFIGURAR_CHAT_ID` por tu Chat ID
3. **Activa** el workflow

---

## 🔗 URLs de Webhooks (para probar)

Una vez activos, los webhooks estarán en:

| Workflow | URL |
|----------|-----|
| Notificación | `http://localhost:5678/webhook/eventos` |
| Sheets | `http://localhost:5678/webhook/eventos-sheets` |
| Alertas | `http://localhost:5678/webhook/eventos-alertas` |

---

## 🧪 Probar los Workflows

### Desde PowerShell:

```powershell
# Probar Workflow 1 - Notificación
$body = @{evento="servicio.creado"; timestamp=(Get-Date -Format o); data=@{servicio_id=1; nombre_servicio="Test"}} | ConvertTo-Json
Invoke-WebRequest -Uri "http://localhost:5678/webhook/eventos" -Method POST -ContentType "application/json" -Body $body -UseBasicParsing

# Probar Workflow 2 - Sheets
Invoke-WebRequest -Uri "http://localhost:5678/webhook/eventos-sheets" -Method POST -ContentType "application/json" -Body $body -UseBasicParsing

# Probar Workflow 3 - Alertas
$bodyAlerta = @{evento="servicio.eliminado"; timestamp=(Get-Date -Format o); data=@{servicio_id=99}} | ConvertTo-Json
Invoke-WebRequest -Uri "http://localhost:5678/webhook/eventos-alertas" -Method POST -ContentType "application/json" -Body $bodyAlerta -UseBasicParsing
```

### Desde el API Gateway (integrado):

```powershell
# Crear servicio - disparará webhooks automáticamente
$body = @{nombre_servicio="Nuevo Servicio"; descripcion="Descripcion test"; duracion=30; proveedor_id=1; categoria_id=1} | ConvertTo-Json
Invoke-WebRequest -Uri "http://127.0.0.1:3000/servicios" -Method POST -ContentType "application/json" -Body $body -UseBasicParsing
```

---

## ✅ Checklist Final

- [ ] n8n corriendo en puerto 5678
- [ ] Credencial Telegram configurada
- [ ] Credencial OpenAI configurada (opcional, para IA)
- [ ] Credencial Google Sheets configurada
- [ ] Workflow 1 activo y funcionando
- [ ] Workflow 2 activo y funcionando  
- [ ] Workflow 3 activo y funcionando
- [ ] Microservicios enviando eventos a n8n

---

## 🏗️ Arquitectura Final

```
┌─────────────┐     HTTP      ┌─────────────┐
│   Cliente   │──────────────▶│   Gateway   │
└─────────────┘               │   (3000)    │
                              └──────┬──────┘
                                     │ RabbitMQ
                    ┌────────────────┼────────────────┐
                    ▼                ▼                ▼
            ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
            │ ServicioMS  │  │ComentarioMS │  │  MCP Server │
            │   (3001)    │  │   (3002)    │  │   (3005)    │
            └──────┬──────┘  └──────┬──────┘  └─────────────┘
                   │                │
                   │  Webhooks HTTP │
                   └───────┬────────┘
                           ▼
                    ┌─────────────┐
                    │     n8n     │
                    │   (5678)    │
                    └──────┬──────┘
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
    ┌──────────┐    ┌──────────┐    ┌──────────┐
    │ Telegram │    │  Sheets  │    │  Alertas │
    └──────────┘    └──────────┘    └──────────┘
```
