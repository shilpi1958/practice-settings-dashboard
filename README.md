# Practice Settings Dashboard

A complete React application for managing healthcare practice settings with dual-role access (Practice Manager and Operations).

## Features

- ✅ **Dual-Role System**: PM (Practice Manager) and Ops (Operations) views
- ✅ **Single Source of Truth**: Shared settings context for data consistency
- ✅ **Complete Settings System**: 45+ settings across 6 modules
- ✅ **Access Control**: Ops can lock/hide settings from PM
- ✅ **User Management**: Doctors and secondary accounts
- ✅ **User Override System**: Customize settings per user
- ✅ **Practice Workflow**: Setup → Approval → Active states
- ✅ **Professional UI**: Built with Tailwind CSS

## Quick Start

### Prerequisites
- Node.js (version 14 or higher)
- npm package manager

### Installation

1. **Navigate to the project folder**:
   ```bash
   cd Marvix_setting
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```

4. **Open your browser** at:
   ```
   http://localhost:3000
   ```

### Alternative: Use Setup Scripts

**Windows**:
```bash
scripts/setup.bat
```

**Mac/Linux**:
```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

## Project Structure

```
Marvix_setting/
├── README.md
├── package.json
├── package-lock.json
├── .gitignore
│
├── docs/                        # All documentation
│   ├── PRD.md                   # Product requirements
│   ├── ARCHITECTURE.md          # System architecture
│   ├── TECHNICAL_DOCUMENTATION.md # Developer technical guide
│   ├── TESTING_GUIDE.md         # Testing instructions
│   ├── DEVELOPER_SETUP.md       # Development setup guide
│   └── USER_GUIDES/             # User documentation
│       ├── PM_GUIDE.md          # Practice Manager guide
│       └── OPS_GUIDE.md         # Operations guide
│
├── scripts/                     # Setup scripts
│   ├── setup.sh                 # Mac/Linux setup
│   └── setup.bat                # Windows setup
│
├── public/                      # Static assets
│   └── index.html
│
└── src/
    ├── App.js                   # Main app component
    ├── index.js                 # Entry point
    ├── index.css                # Global styles
    │
    ├── contexts/                # React contexts
    │   └── SettingsContext.jsx  # Single source of truth for settings
    │
    ├── views/                   # Main view components
    │   ├── OpsDashboard.jsx     # Ops role dashboard
    │   ├── OpsSettingsView.jsx  # Ops settings interface
    │   └── PracticeSettingsDashboard.jsx  # PM settings interface
    │
    ├── components/              # Reusable components
    └── utils/                   # Utility functions
```

## Available Scripts

- **`npm start`** - Runs the app in development mode (http://localhost:3000)
- **`npm run build`** - Builds the app for production
- **`npm test`** - Launches the test runner
- **`npm run eject`** - Ejects from Create React App (⚠️ one-way operation)

## Core Concepts

### Dual-Role System

The application supports two distinct roles:

1. **PM (Practice Manager)**:
   - Configures practice-wide settings
   - Manages users and their permissions
   - Views and edits settings (unless locked by Ops)

2. **Ops (Operations)**:
   - Configures settings before PM gets access
   - Controls what PM can see and edit
   - Manages practice approval workflow
   - Can lock settings as "View Only" or hide them completely

### Single Source of Truth

Both PM and Ops views share the **same settings data** stored in `SettingsContext`:
- Changes in PM view instantly appear in Ops view
- Changes in Ops view instantly appear in PM view
- No data duplication or synchronization issues

See [`docs/TESTING_GUIDE.md`](docs/TESTING_GUIDE.md) for detailed testing instructions.

### Settings Modules

The application includes 6 comprehensive settings modules:

1. **Note Settings** - Patient pronouns, note views, dictation
2. **Controls** - Timezone, authentication, email settings
3. **E/M Settings** - Service types, preventive medicine
4. **EHR Settings - AMD** - Appointments, sync, auto-creation
5. **EHR Settings - Athena** - Integration with Athena EHR
6. **Teleconsult Settings** - Google Calendar, Zoom integration

### Ops Workflow States

Practices go through different states in the Ops system:

- **IN_SETUP** - Ops is configuring settings
- **PENDING_APPROVAL** - Awaiting approver review
- **ACTIVE** - Practice is live, PM has access
- **LOCKED_FOR_CHANGES** - Ops is modifying active practice
- **PENDING_RE_APPROVAL** - Modified practice awaiting approval

## Testing

### Test Practice

A special **"🧪 Test Practice"** is pre-configured to demonstrate the single source of truth:

1. Switch to **Ops View**
2. Click "Configure" on 🧪 Test Practice
3. View pre-configured settings (Patient Pronoun = "He", Timezone = "Pacific", etc.)
4. Switch to **PM View**
5. Verify you see the exact same values
6. Make a change in PM view
7. Switch back to Ops view and verify the change appears

**Full testing instructions**: See [`docs/TESTING_GUIDE.md`](docs/TESTING_GUIDE.md)

## Key Dependencies

- **React** 18.2.0 - UI framework
- **Lucide React** - Icon library
- **Tailwind CSS** - Utility-first CSS framework
- **Create React App** - Build tooling

## Documentation

### For Users
- **[Practice Manager Guide](docs/USER_GUIDES/PM_GUIDE.md)** - Complete PM user guide
- **[Operations Guide](docs/USER_GUIDES/OPS_GUIDE.md)** - Ops member & approver guide

### For Developers
- **[PRD](docs/PRD.md)** - Product requirements & features
- **[Architecture](docs/ARCHITECTURE.md)** - System architecture & data flow
- **[Technical Documentation](docs/TECHNICAL_DOCUMENTATION.md)** - Developer technical guide
- **[Developer Setup](docs/DEVELOPER_SETUP.md)** - Development environment setup
- **[Testing Guide](docs/TESTING_GUIDE.md)** - Testing procedures

## Usage Guide

### PM View

1. **Settings**: Configure practice-wide default values
2. **User Management**: Add/remove doctors and staff
3. **User Overrides**: Set custom values for specific users
4. **Lock States**: Control which users can edit settings

### Ops View

1. **Practice List**: View all practices and their states
2. **Configure Practice**: Set up settings before PM access
3. **Access Control**: Lock settings or hide them from PM
4. **Approval**: Review and approve practice configurations

## Troubleshooting

### Common Issues

**Port already in use**:
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

**Dependencies not installing**:
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

**App not reflecting changes**:
```bash
# Clear build cache
rm -rf build
npm start
```

### Getting Help

1. Check the [Developer Setup](docs/DEVELOPER_SETUP.md)
2. Review [Technical Documentation](docs/TECHNICAL_DOCUMENTATION.md)
3. Read error messages in browser console (F12)
4. Check Node.js version: `node --version` (should be 14+)

## Development

### Adding New Settings

1. Add setting definition to `src/contexts/SettingsContext.jsx`
2. Setting automatically appears in both PM and Ops views
3. No additional code needed - uses shared rendering logic

### Code Organization

- **Contexts** (`src/contexts/`): Shared state management
- **Views** (`src/views/`): Main page components
- **Components** (`src/components/`): Reusable UI components
- **Utils** (`src/utils/`): Helper functions

### Best Practices

- ✅ Always use `useSettings()` hook to access settings
- ✅ Never duplicate settings data
- ✅ Use context methods to update settings
- ✅ Test changes in both PM and Ops views
- ✅ Follow existing component patterns

## Contributing

When making changes:

1. Ensure single source of truth is maintained
2. Test in both PM and Ops views
3. Update documentation if adding features
4. Follow existing code style and structure

## License

This project is for healthcare practice management use.

---

**Version**: 2.0 (Single Source of Truth Implementation)
**Last Updated**: November 25, 2025
