import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const es = {
    nav: {
        home: 'Inicio',
        news: 'Noticias',
        seasons: 'Temporadas',
        teams: 'Equipos',
        admin: 'Admin',
        join: 'Unete',
        market: 'Mercado',
        login: 'Entrar',
        register: 'Registrarse',
        logout: 'Salir',
        admin_panel: 'Panel de administracion',
        admin_short: 'Panel Admin',
        search_placeholder: 'Busca equipo o jugador...'
    },
    common: {
        error: 'Ha ocurrido un error.',
        loading: 'Cargando...',
        team: 'Equipo',
        player: 'Jugador',
        save: 'Guardar',
        cancel: 'Cancelar',
        back: 'Volver',
        delete: 'Eliminar',
        edit: 'Editar'
    },
    home: {
        welcome: 'Bienvenido a la Liga BCL',
        subtitle: 'La mejor competicion de Futbol 7 en Badajoz',
        hero_cta: 'Ver Competiciones',
        about_title: 'Sobre la Liga BCL',
        about_p1: 'La Badajoz Champions League es la competicion de futbol independiente mas grande de la region, enfocada en la competitividad y la gestion profesional.',
        about_p2: 'Unete a nosotros y vive la experiencia de una liga profesional con estadisticas en vivo y cobertura completa.',
        latest_news: 'Ultimas Noticias',
        view_all_news: 'Ver todas',
        features: {
            stats: 'Estadisticas Reales',
            stats_desc: 'Resultados, goleadores y clasificaciones actualizadas al instante.',
            teams: 'Gestion de Equipos',
            teams_desc: 'Perfiles profesionales para cada conjunto y jugador de la liga.',
            news: 'Noticias 24/7',
            news_desc: 'Toda la actualidad y cronicas de la competicion en un solo lugar.'
        },
        teams: {
            loading: 'Cargando equipos...',
            title: 'Nuestros equipos',
            follow: 'Seguir'
        }
    },
    news: {
        title: 'Noticias',
        subtitle: 'Sigue toda la actualidad de la liga',
        loading: 'Cargando noticias...',
        loading_detail: 'Cargando detalle de la noticia...',
        empty: 'No hay noticias publicadas',
        not_found: 'Noticia no encontrada',
        read_more: 'Leer más',
        back_to_wall: 'Volver al muro',
        author_label: 'Publicado por Administración',
        copied: '¡Enlace copiado al portapapeles!',
        share: 'Compartir'
    },
    join: {
        title: 'Únete a la Liga BCL',
        subtitle: 'Liga de Fútbol 7 local de Badajoz',
        success_title: '¡Solicitud recibida!',
        success_msg: 'Hemos recibido tu solicitud y la revisaremos en breve.',
        back_btn: 'Volver atrás',
        team_btn: 'Inscribir equipo',
        sponsor_btn: 'Quiero patrocinar',
        team_form_title: 'Inscripción de equipo',
        sponsor_form_title: 'Patrocinar la liga',
        team_name: 'Nombre del equipo',
        responsible: 'Capitán',
        phone: 'Teléfono',
        email: 'Email',
        comments: 'Comentarios',
        submit_team: 'Enviar solicitud',
        company: 'Empresa',
        contact_person: 'Persona de contacto',
        corporate_email: 'Email corporativo',
        interest_label: 'Especialidad',
        submit_sponsor: 'Enviar solicitud',
        interest_options: {
            general: 'General',
            team: 'Equipos',
            prize: 'Premios',
            other: 'Otro'
        }
    },
    market: {
        title: 'Mercado de fichajes',
        subtitle: '¿Buscas equipo o necesitas jugadores para tu plantilla?',
        add_btn_open: 'Anunciarme como jugador',
        add_btn_close: 'Cerrar formulario',
        form_title: 'Datos del jugador',
        full_name: 'Nombre completo',
        position: 'Posición',
        position_placeholder: 'Ej: Portero, Delantero...',
        level_label: 'Nivel',
        contact: 'Contacto',
        contact_placeholder: 'Ej: @usuario o 600000000',
        about: 'Sobre ti',
        submit: 'Publicar anuncio',
        loading: 'Buscando jugadores...',
        empty: 'No hay jugadores anunciados en este momento. Sé el primero.',
        position_label: 'Posición:',
        default_desc: 'Sin descripción adicional.',
        post_loading: 'Publicando perfil...',
        post_success: '¡Perfil publicado con éxito!',
        post_error: 'Error al publicar perfil',
        conn_error: 'Error de conexión',
        levels: {
            beginner: 'Principiante',
            medium: 'Medio',
            advanced: 'Avanzado',
            pro: 'Profesional/Federado'
        }
    },
    seasons: {
        title: 'Temporadas',
        subtitle: 'Historial completo de la competicion',
        status_active: 'Activa',
        status_finished: 'Finalizada',
        view_details: 'Ver detalles',
        no_seasons: 'No hay temporadas registradas'
    },
    auth: {
        login_title: 'Iniciar Sesion',
        username: 'Usuario',
        password: 'Contrasena',
        login_btn: 'Entrar',
        no_account: '¿No tienes cuenta?',
        click_here: 'Haz clic aqui',
        google_login: 'Iniciar sesion con Google',
        error_connection: 'Error de conexion',
        error_credentials: 'Credenciales incorrectas',
        error_google: 'Error al iniciar sesion con Google',
        back_home: 'Volver al inicio',
        create_account: 'Crear cuenta',
        confirm_password: 'Confirmar contrasena',
        email: 'Correo electronico',
        full_name: 'Nombre completo',
        have_account: '¿Ya tienes cuenta?',
        join_community: 'Unete a la comunidad',
        register_btn: 'Registrarse',
        success_reg: 'Cuenta creada correctamente',
        error_match: 'Las contrasenas no coinciden',
        error_reg: 'No se pudo completar el registro'
    },
    season_dashboard: {
        title: 'Dashboard de Temporada',
        change_season: 'Cambiar Temporada',
        tabs: {
            standings: 'Clasificacion',
            bracket: 'Eliminatorias',
            matches: 'Partidos',
            teams: 'Equipos',
            scorers: 'Goleadores'
        }
    },
    standings: {
        title: 'Clasificacion',
        table: {
            pos: 'Pos',
            team: 'Equipo',
            pj: 'PJ',
            pg: 'PG',
            pe: 'PE',
            pp: 'PP',
            gf: 'GF',
            gc: 'GC',
            dg: 'DG',
            pts: 'Pts'
        }
    },
    matches: {
        title: 'Partidos',
        empty: 'No hay partidos registrados',
        loading: 'Cargando partidos...',
        matchday: 'Jornada',
        finished: 'Finalizado',
        scheduled: 'Programado',
        vs: 'VS'
    },
    bracket: {
        loading: 'Cargando eliminatorias...',
        no_data: 'Aún no hay fases eliminatorias o cruces publicados.',
        by_defining: 'Por definir',
        first_leg: 'Ida',
        second_leg: 'Vuelta',
        waiting_second_leg: 'Esperando vuelta'
    },
    player_details: {
        loading: 'Cargando jugador...',
        not_found: 'Jugador no encontrado',
        free_agent: 'Agente libre',
        back_to_teams: 'Volver a equipos',
        trajectory_title: 'Trayectoria',
        no_history: 'Sin trayectoria registrada',
        performance_title: 'Rendimiento',
        avg_goals_label: 'Promedio de goles',
        total_goals_label: 'Goles totales',
        efficiency_label: 'Eficacia goleadora',
        auto_calc_note: 'Nota: estadísticas calculadas automáticamente.',
        stats: {
            matches: 'Partidos',
            goals: 'Goles',
            yellows: 'Amarillas',
            reds: 'Rojas'
        }
    },
    team_details: {
        loading: 'Cargando detalle del equipo...',
        error_title: 'Error',
        back_to_season: 'Volver a la temporada',
        back_to_teams: 'Volver a equipos',
        instagram_link: 'Instagram del club',
        squad_title: 'Plantilla',
        no_players: 'No hay jugadores registrados en este equipo.',
        last_matches_title: 'Últimos resultados',
        no_matches: 'No hay partidos recientes.'
    },
    sponsors: {
        title: 'Nuestros Patrocinadores',
        cta: 'Publicitate aqui'
    },
    admin: {
        dashboard: {
            title: 'Panel de administracion',
            logout: 'Salir',
            cards: {
                seasons: 'Temporadas',
                seasons_desc: 'Crea y edita temporadas de competicion.',
                teams: 'Equipos',
                teams_desc: 'Gestiona equipos, escudos y datos generales.',
                news: 'Noticias',
                news_desc: 'Publica y actualiza noticias de la liga.',
                sponsors: 'Patrocinadores',
                sponsors_desc: 'Administra los patrocinadores visibles en la web.',
                settings: 'Solicitudes',
                settings_desc: 'Revisa solicitudes de equipos y patrocinadores.',
                users: 'Usuarios',
                users_desc: 'Controla roles y usuarios registrados.'
            }
        },
        seasons: {
            back_to_dashboard: 'Volver al panel',
            manage_title: 'Gestion de temporadas',
            new_season: 'Nueva temporada',
            edit_season: 'Editar temporada',
            list_title: 'Temporadas registradas',
            confirm_delete: '¿Seguro que quieres eliminar esta temporada?',
            form: {
                name_placeholder: 'Nombre de la temporada',
                start: 'Ano inicio',
                end: 'Ano fin',
                status: 'Estado',
                status_planned: 'Planificada',
                status_active: 'Activa',
                status_finished: 'Finalizada',
                submit_create: 'Crear temporada',
                submit_update: 'Guardar cambios',
                cancel: 'Cancelar'
            }
        },
        teams: {
            back_to_dashboard: 'Volver al panel',
            manage_title: 'Gestion de equipos',
            new_team: 'Nuevo equipo',
            edit_team: 'Editar equipo',
            list_title: 'Equipos registrados',
            manage_players: 'Gestionar jugadores',
            confirm_delete: '¿Seguro que quieres eliminar este equipo?',
            form: {
                name: 'Nombre',
                logo: 'Escudo',
                external_url: 'O pega una URL externa',
                main_color: 'Color principal',
                instagram: 'Instagram',
                submit_create: 'Crear equipo',
                submit_update: 'Guardar cambios',
                cancel: 'Cancelar'
            }
        },
        news: {
            manage_title: 'Gestion de noticias',
            new_news: 'Nueva noticia',
            edit_news: 'Editar noticia',
            confirm_delete: '¿Seguro que quieres eliminar esta noticia?',
            post_success: 'Guardado correctamente',
            success_delete: 'Noticia eliminada',
            list: {
                title: 'Noticias publicadas',
                actions: 'Acciones',
                date: 'Fecha',
                empty: 'No hay noticias publicadas',
                loading: 'Cargando noticias...'
            },
            form: {
                title: 'Titulo',
                content: 'Contenido',
                image: 'Imagen',
                external_url: 'O pega una URL externa',
                submit_create: 'Publicar noticia',
                submit_update: 'Guardar cambios',
                cancel: 'Cancelar'
            }
        },
        sponsors: {
            manage_title: 'Gestion de patrocinadores',
            new_sponsor: 'Nuevo patrocinador',
            edit_sponsor: 'Editar patrocinador',
            confirm_delete: '¿Seguro que quieres eliminar este patrocinador?',
            success_delete: 'Patrocinador eliminado',
            list: {
                empty: 'No hay patrocinadores registrados',
                loading: 'Cargando patrocinadores...',
                inactive: 'Inactivo',
                web_link: 'Visitar web'
            },
            form: {
                name: 'Nombre',
                image: 'Logo',
                external_url: 'O pega una URL externa',
                link_url: 'Enlace',
                location: 'Ubicacion',
                active: 'Activo',
                submit_create: 'Crear patrocinador',
                submit_update: 'Guardar cambios',
                cancel: 'Cancelar',
                locations: {
                    header: 'Cabecera',
                    sidebar: 'Lateral',
                    footer: 'Pie'
                }
            }
        },
        settings: {
            back: 'Volver al panel',
            title: 'Solicitudes',
            update: 'Actualizar',
            loading: 'Cargando solicitudes...',
            confirm_delete: '¿Seguro que quieres eliminar esta solicitud?',
            empty_teams: 'No hay solicitudes de equipos.',
            empty_sponsors: 'No hay solicitudes de patrocinio.',
            tabs: {
                teams: 'Equipos',
                sponsors: 'Patrocinios'
            }
        },
        settings_index: {
            back: 'Volver al panel',
            title: 'Solicitudes y ajustes',
            cards: {
                teams_title: 'Solicitudes de equipos',
                teams_desc: 'Revisa inscripciones pendientes y elimina registros antiguos.',
                sponsors_title: 'Solicitudes de patrocinio',
                sponsors_desc: 'Gestiona las peticiones recibidas de empresas patrocinadoras.'
            }
        },
        requests: {
            back: 'Volver a solicitudes',
            loading: 'Cargando solicitudes...',
            empty: 'No hay solicitudes pendientes.',
            confirm_delete: '¿Seguro que quieres eliminar esta solicitud?',
            tabs: {
                teams: 'Equipos',
                sponsors: 'Patrocinios'
            },
            team_title: 'Solicitudes de equipos',
            sponsor_title: 'Solicitudes de patrocinio'
        },
        rules: {
            back: 'Volver al panel',
            title: 'Gestionar normas',
            subtitle: 'Edita el reglamento público del campeonato desde una sola página.',
            field_title: 'Título',
            title_placeholder: 'Título',
            markdown_help: 'Esta sección acepta Markdown. Usa por ejemplo: `# Título`, `## Subtítulo`, `- lista`, `**negrita**`, `[enlace](https://...)`.',
            content_placeholder: 'Escribe aquí las normas del campeonato en Markdown...',
            saving: 'Guardando...',
            save: 'Guardar normas',
            save_success: 'Normas guardadas correctamente',
            save_error: 'No se pudieron guardar las normas'
        },
        squad: {
            back: 'Volver a la temporada',
            title: 'Plantilla',
            list: {
                title: 'Jugadores',
                empty: 'No hay jugadores en esta plantilla.',
                confirm_delete: '¿Seguro que quieres eliminar este jugador?'
            },
            add_player: {
                title_add: 'Anadir jugador',
                title_edit: 'Editar jugador',
                submit_add: 'Anadir',
                submit_edit: 'Guardar cambios',
                cancel: 'Cancelar'
            },
            bulk: {
                title: 'Importacion masiva',
                placeholder: 'Pega una lista de jugadores, uno por linea.',
                submit: 'Importar',
                loading: 'Importando...',
                success: 'Jugadores importados correctamente',
                error: 'No se pudo completar la importacion',
                format: 'Formato: Nombre Apellido - Posicion'
            }
        },
        team_players: {
            back: 'Volver a equipos',
            title: 'Jugadores del equipo',
            list: {
                title: 'Plantilla global',
                empty: 'No hay jugadores registrados.',
                confirm_delete: '¿Seguro que quieres eliminar este jugador?'
            },
            add_player: {
                title: 'Anadir jugador',
                form: {
                    name: 'Nombre',
                    last_name: 'Apellido',
                    photo: 'Foto',
                    photo_manual: 'URL manual de la foto',
                    submit: 'Guardar jugador',
                    positions: {
                        gk: 'Portero',
                        df: 'Defensa',
                        md: 'Centrocampista',
                        fw: 'Delantero'
                    }
                }
            }
        },
        user_management: {
            title: 'Gestion de usuarios',
            desc: 'Cambia roles y elimina usuarios registrados.',
            loading: 'Cargando usuarios...',
            empty: 'No hay usuarios registrados.',
            confirm_delete: '¿Seguro que quieres eliminar este usuario?',
            table: {
                user: 'Usuario',
                email: 'Correo',
                role: 'Rol',
                date: 'Fecha',
                actions: 'Acciones'
            },
            errors: {
                update_role: 'No se pudo actualizar el rol.',
                delete_user: 'No se pudo eliminar el usuario.'
            }
        },
        competition_manager: {
            title: 'Gestion de competicion',
            loading: 'Cargando competicion...',
            empty: 'No hay fases creadas todavia.',
            btn_add_league: 'Anadir fase de liga',
            btn_add_playoff: 'Anadir eliminatoria',
            phase: {
                prompt_name: 'Nombre de la fase',
                prompt_default_league: 'Liga regular',
                prompt_default_playoff: 'Playoff',
                confirm_delete: '¿Seguro que quieres eliminar esta fase?',
                add_jornada: 'Anadir jornada',
                add_ronda: 'Anadir ronda',
                no_children_liga: 'No hay jornadas creadas.',
                no_children_eliminatoria: 'No hay rondas creadas.'
            },
            child: {
                jornada: 'Jornada',
                matches_count: 'partidos',
                add_match: 'Anadir partido',
                prompt_jornada_num: 'Numero de jornada',
                prompt_ronda_name: 'Nombre de la ronda',
                confirm_delete_jornada: '¿Seguro que quieres eliminar esta jornada?',
                confirm_delete_ronda: '¿Seguro que quieres eliminar esta ronda?'
            },
            match: {
                empty: 'No hay partidos en este bloque.',
                confirm_delete: '¿Seguro que quieres eliminar este partido?',
                form: {
                    local: 'Local',
                    visit: 'Visitante',
                    date: 'Fecha',
                    time: 'Hora',
                    location: 'Campo',
                    selector_placeholder: 'Selecciona equipo',
                    error_teams: 'Debes seleccionar los dos equipos.',
                    error_same_team: 'No puedes enfrentar un equipo contra si mismo.',
                    cancel: 'Cancelar'
                }
            },
            teams_ids: {
                title: 'IDs de equipos de temporada',
                desc: 'Referencia rapida para crear y revisar partidos.'
            }
        },
        season_details: {
            back: 'Volver a temporadas',
            title: 'Gestionar temporada',
            tabs: {
                teams: 'Equipos',
                competition: 'Competición'
            },
            teams_list: {
                title: 'Equipos en la temporada',
                empty: 'No hay equipos asignados a esta temporada.',
                manage_squad: 'Gestionar plantilla',
                confirm_remove: '¿Seguro que quieres quitar este equipo de la temporada?'
            },
            add_team: {
                title: 'Añadir equipo',
                desc: 'Selecciona un equipo existente para incluirlo en esta temporada.',
                selector_placeholder: 'Selecciona un equipo',
                submit: 'Añadir equipo',
                not_exists: '¿No existe el equipo?',
                create_new: 'Crear equipo nuevo'
            }
        },
        match_details: {
            back: 'Volver al partido',
            loading: 'Cargando partido...',
            not_found: 'Partido no encontrado',
            local_label: 'Local',
            visit_label: 'Visitante',
            scheduled: 'Programado',
            info: {
                date: 'Fecha',
                time: 'Hora',
                field: 'Campo',
                field_pending: 'Campo pendiente',
                save: 'Guardar datos',
                cancel: 'Cancelar',
                edit: 'Editar'
            },
            events: {
                register: 'Registrar evento',
                empty: 'No hay eventos registrados todavía.',
                confirm_delete: '¿Seguro que quieres borrar este evento?',
                types: {
                    gol: 'Gol',
                    autogol: 'Autogol',
                    yellow: 'Tarjeta amarilla',
                    red: 'Tarjeta roja',
                    substitution: 'Sustitución'
                },
                form: {
                    title: 'Añadir evento',
                    minute: 'Minuto',
                    team: 'Equipo',
                    type: 'Tipo',
                    player: 'Jugador',
                    player_placeholder: 'Selecciona un jugador',
                    save: 'Guardar evento',
                    cancel: 'Cancelar'
                }
            },
            actions: {
                title: 'Acciones del partido',
                desc: 'Gestiona el estado del encuentro y aplica decisiones rápidas.',
                finish_btn: 'Finalizar partido',
                finish_confirm: '¿Seguro que quieres finalizar este partido?',
                forfeit_title: 'Dar partido por perdido',
                forfeit_local: 'Pierde el local',
                forfeit_visit: 'Pierde el visitante',
                forfeit_confirm: '¿Seguro que quieres dar el partido por perdido a {{winner}}?',
                finished_label: 'Partido finalizado'
            }
        }
    }
};

const en = {
    ...es,
    nav: {
        ...es.nav,
        home: 'Home',
        news: 'News',
        seasons: 'Seasons',
        teams: 'Teams',
        join: 'Join',
        market: 'Market',
        login: 'Login',
        register: 'Register',
        logout: 'Logout',
        admin_panel: 'Administration Panel',
        admin_short: 'Admin Panel',
        search_placeholder: 'Search team or player...'
    },
    common: {
        error: 'An error occurred.',
        loading: 'Loading...',
        team: 'Team',
        player: 'Player'
    },
    auth: {
        ...es.auth,
        login_title: 'Login',
        username: 'Username',
        password: 'Password',
        login_btn: 'Login',
        no_account: "Don't have an account?",
        click_here: 'Click here',
        google_login: 'Sign in with Google',
        error_connection: 'Connection error',
        error_credentials: 'Invalid credentials'
    }
};

i18n
    .use(initReactI18next)
    .init({
        resources: {
            es: { translation: es },
            en: { translation: en }
        },
        lng: 'es',
        fallbackLng: 'es',
        interpolation: {
            escapeValue: false
        },
        parseMissingKeyHandler: (key) => {
            const lastPart = key.split('.').pop() || key;
            return lastPart.replace(/_/g, ' ');
        },
        react: {
            useSuspense: false
        }
    });

export default i18n;
