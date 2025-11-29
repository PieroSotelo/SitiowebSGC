from flask import Flask, render_template, flash, request, redirect, url_for
from flask_mysqldb import MySQL
from MySQLdb import _exceptions
import os

app = Flask(__name__)
app.secret_key = "clave_secreta"


app.config['MYSQL_HOST'] = 'practicasgc.chuk8sqc8gt1.us-east-1.rds.amazonaws.com'
app.config['MYSQL_PORT'] = 3306
app.config['MYSQL_USER'] = 'admin'
app.config['MYSQL_PASSWORD'] = 'sistemagestioncontacto'
app.config['MYSQL_DB'] = 'SGC_db'

mysql = MySQL(app)


@app.route('/', methods=['GET', 'POST'])
def index():

    if request.method == 'POST':
        name = request.form['name'].strip()
        email = request.form['email'].strip()
        phone = request.form['phone'].strip()
        service = request.form['service'].strip()

        if not name or not email or not phone or not service:
            flash("Todos los campos son obligatorios", "error")
            return redirect(url_for('index'))

        try:
            cur = mysql.connection.cursor()

            cur.execute("""
                INSERT INTO contactos (name, email, phone, service)
                VALUES (%s, %s, %s, %s)
            """, (name, email, phone, service))

            mysql.connection.commit()
            cur.close()

            flash("Contacto guardado correctamente", "success")
            return redirect(url_for('contactos'))

        except _exceptions.IntegrityError:
            flash("Este correo ya está registrado", "error")
            return redirect(url_for('index'))

    return render_template('index.html')


@app.route('/contactos')
def contactos():
    cur = mysql.connection.cursor()
    cur.execute("SELECT * FROM contactos ORDER BY id DESC")
    data = cur.fetchall()
    cur.close()



    return render_template('contactos.html', contactos=data)


@app.route('/editar/<int:id>', methods=['GET', 'POST'])
def editar(id):
    cur = mysql.connection.cursor()

    if request.method == 'POST':
        name = request.form['name']
        email = request.form['email']
        phone = request.form['phone']
        service = request.form['service']

        cur.execute("""
            UPDATE contactos
            SET name=%s, email=%s, phone=%s, service=%s
            WHERE id=%s
        """, (name, email, phone, service, id))

        mysql.connection.commit()
        cur.close()

        flash("Contacto actualizado correctamente", "success")
        return redirect(url_for('contactos'))

    cur.execute("SELECT * FROM contactos WHERE id=%s", (id,))
    contacto = cur.fetchone()
    cur.close()

    return render_template('editar.html', contacto=contacto)


@app.route('/eliminar/<int:id>')
def eliminar(id):
    cur = mysql.connection.cursor()
    cur.execute("DELETE FROM contactos WHERE id=%s", (id,))
    mysql.connection.commit()
    cur.close()

    flash("Contacto eliminado", "error")
    return redirect(url_for('contactos'))

if __name__ == '__main__':
    app.run(host="0.0.0.0", port=5000)
