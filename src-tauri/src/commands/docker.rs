use bollard::container::{
    Config, CreateContainerOptions, ListContainersOptions, RemoveContainerOptions,
    StartContainerOptions, StopContainerOptions,
};
use bollard::Docker;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ContainerInfo {
    pub id: String,
    pub name: String,
    pub image: String,
    pub status: String,
    pub state: String,
    pub created: i64,
}

/// List all Docker containers
#[tauri::command]
pub async fn list_containers() -> Result<Vec<ContainerInfo>, String> {
    let docker = Docker::connect_with_local_defaults()
        .map_err(|e| format!("Failed to connect to Docker: {}", e))?;

    let options = Some(ListContainersOptions::<String> {
        all: true,
        ..Default::default()
    });

    let containers = docker
        .list_containers(options)
        .await
        .map_err(|e| format!("Failed to list containers: {}", e))?;

    let container_infos: Vec<ContainerInfo> = containers
        .iter()
        .map(|container| {
            let id = container.id.clone().unwrap_or_default();
            let name = container
                .names
                .as_ref()
                .and_then(|names| names.first())
                .map(|n| n.trim_start_matches('/').to_string())
                .unwrap_or_default();
            let image = container.image.clone().unwrap_or_default();
            let status = container.status.clone().unwrap_or_default();
            let state = container.state.clone().unwrap_or_default();
            let created = container.created.unwrap_or(0);

            ContainerInfo {
                id,
                name,
                image,
                status,
                state,
                created,
            }
        })
        .collect();

    Ok(container_infos)
}

/// Create a new Docker container
#[tauri::command]
pub async fn create_container(name: String, image: String) -> Result<String, String> {
    let docker = Docker::connect_with_local_defaults()
        .map_err(|e| format!("Failed to connect to Docker: {}", e))?;

    let config = Config {
        image: Some(image.clone()),
        ..Default::default()
    };

    let options = CreateContainerOptions {
        name: name.clone(),
        platform: None,
    };

    let container = docker
        .create_container(Some(options), config)
        .await
        .map_err(|e| format!("Failed to create container: {}", e))?;

    Ok(container.id)
}

/// Delete a Docker container
#[tauri::command]
pub async fn delete_container(id: String) -> Result<(), String> {
    let docker = Docker::connect_with_local_defaults()
        .map_err(|e| format!("Failed to connect to Docker: {}", e))?;

    let options = Some(RemoveContainerOptions {
        force: true,
        ..Default::default()
    });

    docker
        .remove_container(&id, options)
        .await
        .map_err(|e| format!("Failed to delete container: {}", e))?;

    Ok(())
}

/// Start a Docker container
#[tauri::command]
pub async fn start_container(id: String) -> Result<(), String> {
    let docker = Docker::connect_with_local_defaults()
        .map_err(|e| format!("Failed to connect to Docker: {}", e))?;

    docker
        .start_container(&id, None::<StartContainerOptions<String>>)
        .await
        .map_err(|e| format!("Failed to start container: {}", e))?;

    Ok(())
}

/// Stop a Docker container
#[tauri::command]
pub async fn stop_container(id: String) -> Result<(), String> {
    let docker = Docker::connect_with_local_defaults()
        .map_err(|e| format!("Failed to connect to Docker: {}", e))?;

    docker
        .stop_container(&id, None::<StopContainerOptions>)
        .await
        .map_err(|e| format!("Failed to stop container: {}", e))?;

    Ok(())
}
