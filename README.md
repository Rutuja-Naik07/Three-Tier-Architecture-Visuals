# 🚂 The Request Express — 3-Tier Architecture on AWS

One request. One night train. **Three towers.**

An interactive visual that rides a single browser request through a tiny AWS city:

**You → ALB Gate → Web Tower (EC2, public) → App Tower (EC2, private) → Data Vault (RDS, private) → back to you**

## ✨ What makes it special

- 🚂 A glowing train physically rides the elevated track between stations — wheels turning, steam puffing, headlight on
- 🏙️ The three tiers are three towers: mint **Web Tower**, violet **App Tower**, gold **Data Vault**, inside a VPC city wall with public and private districts
- 🛡️ Security Group guards light up at every door, showing the chain: each tier only accepts traffic from the tier before it
- 📋 **3 panels below explain in sync** at every station — *What is happening now? · Why does it matter? · Remember this* — changing colour with the active tower
- 🎫 A ticket strip at the bottom with the route, the city rule, and the guards rule

## 🎮 How to explore

- Press **▶ Ride the full journey** and watch the train travel all 7 stations
- Click any tower, station pill, or use **← →** arrow keys
- Deep-link a station, e.g. `#step-4` opens directly at the App Tower

## 🧠 The architecture, in simple words

| Tier | AWS service | Subnet | Job |
|---|---|---|---|
| Web | EC2 + Nginx/Apache, behind ALB | Public | Serve pages, face the internet |
| App | EC2 | Private | Business logic, APIs |
| Data | Amazon RDS | Private | Store data safely |

Security Groups chain tier by tier: Internet → ALB (443) → Web → App → RDS (3306/5432). No tier can be reached by skipping the one before it.

## 📁 Files

- `index.html` — page structure and the SVG city
- `style.css` — night-city styling and animations
- `script.js` — train movement, station data, panel sync
- `Dockerfile` — serve with Nginx in a container

## 🐳 Run with Docker

```bash
docker build -t request-express .
docker run -p 8080:80 request-express
# open http://localhost:8080
```

Made with ❤️ by **LearnAndBuildWithRutuja** — DevOps & Cloud in simple words.
