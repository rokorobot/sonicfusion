import axios from 'axios';

const API_URL = 'http://localhost:8000';

export const uploadFiles = async (audioFile, videoFiles, durationMode) => {
    const formData = new FormData();
    formData.append('audio', audioFile);
    formData.append('duration_mode', durationMode);

    videoFiles.forEach((file) => {
        formData.append('videos', file);
    });

    const response = await axios.post(`${API_URL}/upload`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return response.data;
};

export const getJobStatus = async (jobId) => {
    const response = await axios.get(`${API_URL}/status/${jobId}`);
    return response.data;
};

export const getDownloadUrl = (filename) => {
    // The backend returns a relative path like /download/filename
    // We need to prepend the API_URL if it's not on the same origin
    return `${API_URL}/download/${filename}`;
}
