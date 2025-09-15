import { Component, OnInit } from '@angular/core';
import { IUsuarioInterface } from '../../Interface/iusuario.interface';
import { LoginService } from '../../service/login.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { generarFactura} from './factura.js';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-dashboard.component',
  imports: [FormsModule, ReactiveFormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  lista_usaurio: IUsuarioInterface[] = [];
  usuarioSeleccionado: IUsuarioInterface | null = null;


  constructor(private usuariosServicio: LoginService) {}

  ngOnInit(): void {
    this.usuariosServicio.todos_usuarios().subscribe(lista => {
      this.lista_usaurio = lista;
      this.cargarUsuarios();
    });
  }

  generarFacturaUsuario(usuario: IUsuarioInterface) {
    generarFactura(usuario);
  }
  
  cargarUsuarios() {
    this.usuariosServicio.todos_usuarios().subscribe(lista => {
      this.lista_usaurio = lista;
    });
  }

   editarUsuario(usuario: IUsuarioInterface) {
    this.usuarioSeleccionado = { ...usuario };

    Swal.fire({
      title: 'Editar Usuario',
      html:
        `<input id="swal-nombre" class="swal2-input" placeholder="Nombre" value="${usuario.nombre}">` +
        `<input id="swal-apellido" class="swal2-input" placeholder="Apellido" value="${usuario.apellido}">` +
        `<input id="swal-email" class="swal2-input" placeholder="Email" value="${usuario.email}">` +
        `<input id="swal-activo" type="checkbox" ${usuario.activo ? 'checked' : ''}> Activo`,
      focusConfirm: false,
      preConfirm: () => {
        const nombre = (document.getElementById('swal-nombre') as HTMLInputElement).value;
        const apellido = (document.getElementById('swal-apellido') as HTMLInputElement).value;
        const email = (document.getElementById('swal-email') as HTMLInputElement).value;
        const activo = (document.getElementById('swal-activo') as HTMLInputElement).checked;

        return { nombre, apellido, email, activo };
      }
    }).then(result => {
      if (result.isConfirmed && this.usuarioSeleccionado) {
        const datos = result.value!;
        const usuarioActualizado: IUsuarioInterface = {
          id: this.usuarioSeleccionado.id,
          nombre: datos.nombre,
          apellido: datos.apellido,
          email: datos.email,
          contrasenia: this.usuarioSeleccionado.contrasenia, // Mantener contraseña
          activo: datos.activo
        };

        this.usuariosServicio.actualizarUsuario(usuarioActualizado).subscribe(() => {
          Swal.fire('Éxito', 'Usuario actualizado correctamente', 'success');
          this.cargarUsuarios();
        }, error => {
          Swal.fire('Error', 'No se pudo actualizar el usuario', 'error');
        });
      }
    });
  }
  eliminarUsuario(id?: number) {
    if (!id) return;

    Swal.fire({
      title: '¿Estás seguro?',
      text: "No podrás revertir esto",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then(result => {
      if (result.isConfirmed) {
        this.usuariosServicio.eliminarUsuario(id).subscribe(() => {
          Swal.fire('Eliminado!', 'El usuario ha sido eliminado.', 'success');
          this.cargarUsuarios();
        }, error => {
          Swal.fire('Error', 'No se pudo eliminar el usuario', 'error');
        });
      }
    });
    }

  imprimir() {
    const html = document.getElementById('area_imprimir')?.innerHTML;
    const ventana = window.open('', '', 'height=600, width=900');
    ventana?.document.open();
    ventana?.document.write(
      `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Nuevo</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" type="image/x-icon" href="favicon.ico">
  <style>
@media print{
  button{
    display: none;
  }
}
@page{
  size: A4 portrait;
  margin: 12mm
}
  </style>
</head>
<body onload="window.print(); window.close();">
${html}
  
</body>
</html>`
    );
  }
}
